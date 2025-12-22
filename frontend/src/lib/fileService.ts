/**
 * ファイル管理サービス
 * アップロード、ダウンロード、ファイル一覧取得を提供
 */

import { getApiUrl, getCommonFetchOptions, getServerFetchOptions } from "./apiClient";

// ========== 型定義 ==========

/**
 * ファイル情報
 */
export interface FileInfo {
    name: string;
    size: number;
    upload_date: string;
}

/**
 * アップロード結果
 */
export interface UploadResult {
    filename: string;
    success: boolean;
    message?: string;
}

/**
 * ファイル一覧取得結果
 */
export interface FileListResponse {
    files: FileInfo[];
    total: number;
}

/**
 * 統一されたAPI レスポンス形式 (fetchWorkExpAPI と同様)
 */
export interface FileListAPIResponse {
    status: number;
    message: string;
    data: FileListResponse;
}

/**
 * ファイルダウンロード結果
 */
export interface FileDownloadResult {
    filename: string;
    size: number;
    success: boolean;
}

/**
 * ファイルダウンロードAPI レスポンス形式
 */
export interface FileDownloadAPIResponse {
    status: number;
    message: string;
    data: FileDownloadResult;
}

/**
 * ファイル操作エラー
 */
export class FileServiceError extends Error {
    constructor(
        message: string,
        public readonly status?: number,
        public readonly code?: string
    ) {
        super(message);
        this.name = 'FileServiceError';
    }
}

// ========== サービス関数 ==========

/**
 * ファイルをアップロードする
 * @param file アップロードするファイル
 * @returns アップロード結果
 * @throws FileServiceError アップロードに失敗した場合
 */
export async function uploadFile(file: File): Promise<UploadResult> {
    if (!file) {
        throw new FileServiceError('ファイルが指定されていません', 400, 'INVALID_FILE');
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch(
            `${getApiUrl()}/dummy/upload`,
            getCommonFetchOptions({
                method: "POST",
                body: formData,
                headers: {}, // FormDataの場合はContent-Typeを自動設定
            })
        );

        if (!response.ok) {
            const errorMessage = await response.text().catch(() => 'アップロードに失敗しました');
            throw new FileServiceError(
                errorMessage,
                response.status,
                'UPLOAD_FAILED'
            );
        }

        const result = await response.json();
        return {
            filename: result.filename || file.name,
            success: true,
            message: result.message
        };
    } catch (error) {
        console.error("Upload error:", error);

        if (error instanceof FileServiceError) {
            throw error;
        }

        throw new FileServiceError(
            'ネットワークエラーまたはサーバーエラーが発生しました',
            500,
            'NETWORK_ERROR'
        );
    }
}

/**
 * 統一されたファイル一覧取得関数
 * サーバーコンポーネントとクライアントコンポーネントの両方で使用可能
 * fetchWorkExpAPI と同じスタイルで実装
 */
export async function fetchFileListAPI(): Promise<FileListAPIResponse> {
    const url = `${getApiUrl()}/dummy/files`;

    // サーバーサイドかクライアントサイドかを自動判別して適切なオプションを取得
    const isServerSide = typeof window === 'undefined';
    const options = isServerSide
        ? await getServerFetchOptions({ cache: "no-store" })
        : getCommonFetchOptions({ cache: "no-store" });

    return fetch(url, options)
        .then(async (response) => {
            const data = await response.json();

            switch (response.status) {
                case 200:
                    // レスポンス形式を標準化
                    const files = Array.isArray(data.files) ? data.files : [];
                    return {
                        status: 200,
                        message: "ファイル一覧の取得に成功しました",
                        data: {
                            files: files,
                            total: data.total || files.length
                        },
                    };
                case 401:
                    return {
                        status: 401,
                        message: "認証が必要です",
                        data: {
                            files: [],
                            total: 0
                        },
                    };
                case 404:
                    return {
                        status: 404,
                        message: "ファイルが見つかりません",
                        data: {
                            files: [],
                            total: 0
                        },
                    };
                default:
                    return {
                        status: response.status,
                        message: `エラーが発生しました (${response.status})`,
                        data: {
                            files: [],
                            total: 0
                        },
                    };
            }
        })
        .catch((error) => {
            console.error("ファイル一覧取得中にエラーが発生しました:", error);
            return {
                status: 500,
                message: "ネットワークエラーが発生しました",
                data: {
                    files: [],
                    total: 0
                },
            };
        });
}

/**
 * 統一されたファイルダウンロード関数
 * サーバーコンポーネントとクライアントコンポーネントの両方で使用可能
 * fetchWorkExpAPI と同じスタイルで実装
 */
export async function fetchFileDownloadAPI(filename: string): Promise<FileDownloadAPIResponse> {
    const url = `${getApiUrl()}/dummy/download/${encodeURIComponent(filename)}`;

    // サーバーサイドかクライアントサイドかを自動判別して適切なオプションを取得
    const isServerSide = typeof window === 'undefined';
    const options = isServerSide
        ? await getServerFetchOptions({ cache: "no-store" })
        : getCommonFetchOptions({ cache: "no-store" });

    // バリデーション
    if (!filename || filename.trim() === '') {
        return {
            status: 400,
            message: 'ファイル名が指定されていません',
            data: {
                filename: filename || '',
                size: 0,
                success: false
            }
        };
    }

    // サーバーサイド環境では実際のダウンロードを実行できない
    if (isServerSide) {
        return {
            status: 500,
            message: 'ダウンロードはブラウザ環境でのみ実行可能です',
            data: {
                filename,
                size: 0,
                success: false
            }
        };
    }

    return fetch(url, options)
        .then(async (response) => {
            switch (response.status) {
                case 200:
                    try {
                        // ファイルデータを取得
                        const blob = await response.blob();

                        // ブラウザダウンロードを実行
                        const downloadUrl = window.URL.createObjectURL(blob);
                        const link = document.createElement("a");
                        link.href = downloadUrl;
                        link.download = filename;

                        // DOM に追加してクリック
                        document.body.appendChild(link);
                        link.click();

                        // クリーンアップ
                        document.body.removeChild(link);
                        window.URL.revokeObjectURL(downloadUrl);

                        return {
                            status: 200,
                            message: 'ファイルダウンロードに成功しました',
                            data: {
                                filename,
                                size: blob.size,
                                success: true
                            }
                        };
                    } catch (downloadError) {
                        console.error('ダウンロード処理中にエラーが発生しました:', downloadError);
                        return {
                            status: 500,
                            message: 'ダウンロード処理中にエラーが発生しました',
                            data: {
                                filename,
                                size: 0,
                                success: false
                            }
                        };
                    }

                case 401:
                    return {
                        status: 401,
                        message: '認証が必要です',
                        data: {
                            filename,
                            size: 0,
                            success: false
                        }
                    };

                case 404:
                    return {
                        status: 404,
                        message: 'ファイルが見つかりません',
                        data: {
                            filename,
                            size: 0,
                            success: false
                        }
                    };

                default:
                    return {
                        status: response.status,
                        message: `ダウンロードに失敗しました (${response.status})`,
                        data: {
                            filename,
                            size: 0,
                            success: false
                        }
                    };
            }
        })
        .catch((error) => {
            console.error('ダウンロード中にネットワークエラーが発生しました:', error);
            return {
                status: 500,
                message: 'ネットワークエラーが発生しました',
                data: {
                    filename,
                    size: 0,
                    success: false
                }
            };
        });
}

/**
 * ファイルサイズを人間が読みやすい形式に変換する
 * @param bytes ファイルサイズ（バイト）
 * @returns フォーマットされたファイルサイズ文字列
 */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * ファイル拡張子を取得する
 * @param filename ファイル名
 * @returns ファイル拡張子（ドット付き）
 */
export function getFileExtension(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    return lastDot !== -1 ? filename.slice(lastDot) : '';
}

/**
 * ファイルタイプを判定する
 * @param filename ファイル名
 * @returns ファイルタイプ
 */
export function getFileType(filename: string): 'image' | 'document' | 'archive' | 'other' {
    const ext = getFileExtension(filename).toLowerCase();

    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(ext)) {
        return 'image';
    }
    if (['.pdf', '.doc', '.docx', '.txt', '.md'].includes(ext)) {
        return 'document';
    }
    if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(ext)) {
        return 'archive';
    }

    return 'other';
}