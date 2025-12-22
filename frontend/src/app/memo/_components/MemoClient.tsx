"use client";

import React from "react";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorMessage from "@/components/common/ErrorMessage";
import FileUploadForm from "./FileUploadForm";
import FileTable from "./FileTable";
import { useFileManagement, useFileUpload, useFileDownload } from "./useMemoHooks";
import { FileInfo } from "@/lib/fileService";

interface MemoClientProps {
    initialFiles: FileInfo[];
    initialError: string | null;
}

/**
 * メモ管理のクライアント側コンポーネント
 * インタラクティブな機能（アップロード、ダウンロード、リアルタイム更新）を担当
 */
const MemoClient = ({ initialFiles, initialError }: MemoClientProps) => {
    const { files, loading, error, fetchFiles } = useFileManagement(initialFiles, initialError);
    const uploadHook = useFileUpload(fetchFiles);
    const { handleDownload } = useFileDownload();

    // エラー状態の表示
    if (error) {
        return <ErrorMessage message={error} />;
    }

    return (
        <>
            {/* ファイルアップロードセクション */}
            <section className="mb-8">
                <FileUploadForm
                    selectedFile={uploadHook.selectedFile}
                    uploading={uploadHook.uploading}
                    message={uploadHook.message}
                    messageType={uploadHook.messageType}
                    fileInputRef={uploadHook.fileInputRef}
                    onFileSelect={uploadHook.handleFileSelect}
                    onUpload={uploadHook.handleUpload}
                />
            </section>

            {/* ファイル一覧セクション */}
            <section>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-semibold text-gray-900">
                        アップロード済みファイル
                    </h2>
                    <button
                        onClick={fetchFiles}
                        disabled={loading}
                        className="px-4 py-2 text-sm bg-slate-600 text-white rounded-md hover:bg-slate-700 disabled:bg-slate-400 transition-colors"
                        aria-label="ファイル一覧を更新"
                    >
                        {loading ? "更新中..." : "🔄 更新"}
                    </button>
                </div>

                {loading ? (
                    <div
                        className="flex justify-center py-8"
                        role="status"
                        aria-label="ファイル一覧を読み込み中"
                    >
                        <LoadingSpinner />
                    </div>
                ) : (
                    <FileTable
                        files={files}
                        onDownload={handleDownload}
                    />
                )}
            </section>
        </>
    );
};

export default MemoClient;