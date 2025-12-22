import React from 'react';
import { FileInfo, formatFileSize } from '@/lib/fileService';

export interface FileTableProps {
    files: FileInfo[];
    onDownload: (filename: string) => void;
}

/**
 * ファイル一覧テーブルコンポーネント
 * アップロード済みファイルの一覧表示とダウンロード機能を提供
 */
const FileTable = ({ files, onDownload }: FileTableProps) => {
    if (files.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-600">
                    アップロードされたファイルはありません
                </p>
                <p className="text-sm text-gray-400 mt-2">
                    上記のフォームからファイルをアップロードしてください
                </p>
            </div>
        );
    }

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden">
            <table className="w-full border-collapse">
                <thead>
                    <tr className="bg-slate-100">
                        <th className="p-3 text-left border-b border-gray-300 font-semibold text-slate-700">
                            ファイル名
                        </th>
                        <th className="p-3 text-left border-b border-gray-300 font-semibold text-slate-700">
                            サイズ
                        </th>
                        <th className="p-3 text-left border-b border-gray-300 font-semibold text-slate-700">
                            アップロード日時
                        </th>
                        <th className="p-3 text-center border-b border-gray-300 font-semibold text-slate-700">
                            アクション
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {files.map((file, index) => (
                        <tr
                            key={`${file.name}-${index}`}
                            className="border-b border-gray-200 hover:bg-blue-50 transition-colors"
                        >
                            <td className="p-3 break-all" title={file.name}>
                                {file.name}
                            </td>
                            <td className="p-3 text-gray-600">
                                {formatFileSize(file.size)}
                            </td>
                            <td className="p-3 text-gray-600">
                                {file.upload_date}
                            </td>
                            <td className="p-3 text-center">
                                <button
                                    onClick={() => onDownload(file.name)}
                                    className="px-3 py-1 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 active:bg-emerald-800 transition-colors text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 shadow-sm hover:shadow-md"
                                    aria-label={`${file.name}をダウンロード`}
                                >
                                    ダウンロード
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default FileTable;