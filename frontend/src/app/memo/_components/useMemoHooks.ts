import { useState, useEffect, useCallback, useRef, ChangeEvent, FormEvent } from "react";
import {
    uploadFile,
    fetchFileListAPI,
    fetchFileDownloadAPI,
    FileInfo,
    UploadResult,
    FileServiceError
} from "@/lib/fileService";
import { MessageType } from "./Message";

/**
 * ファイル管理のカスタムフック
 * ファイル一覧の取得と状態管理を行う
 */
export function useFileManagement(initialFiles: FileInfo[], initialError?: string | null) {
    const [files, setFiles] = useState<FileInfo[]>(initialFiles);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(initialError || null);

    const fetchFiles = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetchFileListAPI();

            if (response.status === 200) {
                setFiles(response.data.files || []);
            } else {
                setError(response.message);
                setFiles([]);
            }
        } catch (error) {
            console.error("ファイル一覧の取得に失敗しました:", error);
            setError("ファイル一覧の取得に失敗しました");
            setFiles([]);
        } finally {
            setLoading(false);
        }
    }, []);

    return { files, loading, error, fetchFiles };
}

/**
 * ファイルアップロードのカスタムフック
 * アップロード機能と関連する状態管理を行う
 */
export function useFileUpload(onUploadSuccess: () => void) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState<MessageType>("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] || null;
        setSelectedFile(file);
        setMessage("");
        setMessageType("");
    }, []);

    const handleUpload = useCallback(async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedFile) {
            setMessage("ファイルを選択してください");
            setMessageType("error");
            return;
        }

        setUploading(true);
        setMessage("");
        setMessageType("");

        try {
            const response: UploadResult = await uploadFile(selectedFile);
            setMessage(`アップロード完了: ${response.filename}`);
            setMessageType("success");
            setSelectedFile(null);

            // ファイル入力をリセット
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            // ファイル一覧を更新
            await onUploadSuccess();
        } catch (error) {
            console.error("アップロードに失敗しました:", error);

            if (error instanceof FileServiceError) {
                setMessage(error.message);
            } else {
                setMessage("アップロードに失敗しました");
            }
            setMessageType("error");
        } finally {
            setUploading(false);
        }
    }, [selectedFile, onUploadSuccess]);

    return {
        selectedFile,
        uploading,
        message,
        messageType,
        fileInputRef,
        handleFileSelect,
        handleUpload
    };
}

/**
 * ファイルダウンロードのカスタムフック
 * ダウンロード機能を提供する
 */
export function useFileDownload() {
    const [downloading, setDownloading] = useState<string | null>(null);

    const handleDownload = useCallback(async (filename: string) => {
        try {
            setDownloading(filename);

            const response = await fetchFileDownloadAPI(filename);

            if (response.status === 200) {
                // ダウンロード成功 - 既にブラウザダウンロードが実行されている
                console.log(`ダウンロード完了: ${response.data.filename} (${response.data.size} bytes)`);
            } else {
                // エラー表示 - より良いエラー通知方法を検討
                alert(`ダウンロードエラー: ${response.message}`);
            }
        } catch (error) {
            console.error("ダウンロードに失敗しました:", error);
            alert("ダウンロードに失敗しました");
        } finally {
            setDownloading(null);
        }
    }, []);

    return {
        downloading,
        handleDownload
    };
}