import { fetchFileListAPI, FileInfo } from "@/lib/fileService";
import MemoClient from "./_components/MemoClient";

// 動的レンダリングを強制
export const dynamic = "force-dynamic";

/**
 * メモ管理ページ（サーバーコンポーネント）
 * ファイル一覧をサーバーサイドで取得してクライアントコンポーネントに渡す
 */
export default async function MemoPage() {
    let initialFiles: FileInfo[] = [];
    let initialError: string | null = null;

    try {
        const response = await fetchFileListAPI();

        if (response.status === 200) {
            initialFiles = response.data.files || [];
        } else {
            initialError = response.message;
        }
    } catch (error) {
        console.error("ファイル一覧の取得に失敗しました:", error);
        initialError = "ファイル一覧の取得に失敗しました";
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-center text-gray-900">ファイル一時保管</h1>
            </header>

            <main>
                <MemoClient initialFiles={initialFiles} initialError={initialError} />
            </main>
        </div>
    );
}
