import React, { ChangeEvent, FormEvent } from 'react';
import LoadingSpinner from "@/components/common/LoadingSpinner";
import Message, { MessageType } from "./Message";

export interface FileUploadFormProps {
    selectedFile: File | null;
    uploading: boolean;
    message: string;
    messageType: MessageType;
    fileInputRef: React.RefObject<HTMLInputElement>;
    onFileSelect: (event: ChangeEvent<HTMLInputElement>) => void;
    onUpload: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * ファイルアップロードフォームコンポーネント
 * ファイル選択とアップロード機能を提供
 */
const FileUploadForm = ({
    selectedFile,
    uploading,
    message,
    messageType,
    fileInputRef,
    onFileSelect,
    onUpload
}: FileUploadFormProps) => {
    return (
        <div className="border border-blue-200 rounded-lg p-6 mb-8 bg-blue-50">
            <h2 className="text-xl font-semibold mb-4 text-blue-900">ファイルアップロード</h2>
            <form onSubmit={onUpload}>
                <div className="mb-4">
                    <input
                        ref={fileInputRef}
                        type="file"
                        onChange={onFileSelect}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        disabled={uploading}
                        aria-label="アップロードするファイルを選択"
                    />
                </div>
                <button
                    type="submit"
                    disabled={uploading || !selectedFile}
                    className={`px-6 py-2 rounded-md text-white font-medium transition-colors ${
                        uploading || !selectedFile
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
                    }`}
                    aria-label={uploading ? "アップロード中" : "ファイルをアップロード"}
                >
                    {uploading ? (
                        <span className="flex items-center gap-2">
                            <LoadingSpinner size="small" />
                            アップロード中...
                        </span>
                    ) : (
                        "アップロード"
                    )}
                </button>
            </form>
            <Message message={message} type={messageType} />
        </div>
    );
};

export default FileUploadForm;