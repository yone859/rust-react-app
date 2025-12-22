/**
 * 認証関連のユーティリティ関数
 */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * サーバーサイドでの認証チェック（リダイレクト付き）
 * トークンが存在しない場合は指定されたURLにリダイレクト
 *
 * @param redirectPath リダイレクト先のパス（デフォルト: "/login"）
 */
export async function requireAuth(redirectPath: string = "/login") {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token");

    if (!token) {
        redirect(redirectPath);
    }
}

/**
 * クッキーから認証状態をチェックする関数
 * HttpOnlyクッキーの存在確認（JavaScriptからは値は読み取れない）
 */
export function isAuthenticatedFromCookie(): boolean {
    // HttpOnlyクッキーはJavaScriptから直接読み取れないため、
    // APIリクエストで認証状態を確認するのが適切だが、
    // ここでは一時的にクッキーの存在をチェック
    if (typeof window === "undefined") {
        // サーバーサイドでは常にtrueを返す（実際の認証はRust側で処理）
        return true;
    }

    // クライアントサイドでは、認証が必要な場合はサーバーにリクエストを送信して確認
    // 一時的な実装として、非HttpOnlyクッキーまたは別の方法で確認
    return document.cookie.includes("auth_token");
}

/**
 * ログアウト処理（クッキーをクリア）
 */
export function logout(): void {
    if (typeof window !== "undefined") {
        // クッキーを削除（有効期限を過去に設定）
        document.cookie = "auth_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT";

        // 必要に応じてlocalStorageもクリア
        localStorage.removeItem("auth_token");

        // ログインページにリダイレクト
        window.location.href = "/login";
    }
}

/**
 * 認証状態をAPIで確認する関数（より確実な方法）
 */
export async function checkAuthenticationStatus(): Promise<boolean> {
    try {
        const response = await fetch("/api/auth/check", {
            credentials: "include", // クッキーを送信
        });
        return response.ok;
    } catch (error) {
        console.error("Authentication check failed:", error);
        return false;
    }
}
