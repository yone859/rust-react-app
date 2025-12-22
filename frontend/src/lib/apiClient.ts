/**
 * 統一的なAPI接続のためのユーティリティ
 * SSR環境とクライアント環境の両方で使用可能
 */
export function getApiUrl(): string {
    const isServer = typeof window === 'undefined';

    // SSR環境（サーバーサイド）ではAPI_URL、クライアント環境ではNEXT_PUBLIC_API_URL
    const apiUrl = isServer
        ? process.env.API_URL  // Docker内での接続（backend:8080）
        : process.env.NEXT_PUBLIC_API_URL;  // ブラウザでの接続（localhost:8080）

    if (!apiUrl) {
        throw new Error('API URLが設定されていません');
    }

    return apiUrl;
}

/**
 * 共通のfetchオプションを取得する関数
 */
export function getCommonFetchOptions(additionalOptions?: RequestInit): RequestInit {
    return {
        cache: "no-store",
        credentials: 'include', // クッキーを自動で送信
        headers: {
            'Content-Type': 'application/json',
            ...additionalOptions?.headers,
        },
        ...additionalOptions,
    };
}

/**
 * クライアントサイド専用：Authorizationヘッダー付きfetchオプションを取得する関数
 */
export function getClientFetchOptions(additionalOptions?: RequestInit): RequestInit {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    // クライアントサイドでのみトークンをAuthorizationヘッダーに設定
    if (typeof window !== 'undefined') {
        let token = null;

        // まずCookieからauth_tokenを取得を試行
        const cookies = document.cookie.split(';');
        const authCookie = cookies.find(cookie => cookie.trim().startsWith('auth_token='));
        if (authCookie) {
            token = authCookie.split('=')[1].trim();
        }

        // CookieになければlocalStorageから取得
        if (!token) {
            const storedToken = localStorage.getItem('auth_token');
            const expiresStr = localStorage.getItem('auth_token_expires');

            if (storedToken && expiresStr) {
                const expires = parseInt(expiresStr);
                if (Date.now() < expires) {
                    token = storedToken;
                } else {
                    localStorage.removeItem('auth_token');
                    localStorage.removeItem('auth_token_expires');
                }
            }
        }

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }

    // additionalOptionsのheadersをマージ
    if (additionalOptions?.headers) {
        Object.entries(additionalOptions.headers).forEach(([key, value]) => {
            if (typeof value === 'string') {
                headers[key] = value;
            }
        });
    }

    return {
        cache: "no-store",
        credentials: 'include', // クッキーを自動で送信
        headers,
        ...additionalOptions,
    };
}

/**
 * サーバーサイド専用：クッキー付きfetchオプションを取得する関数
 */
export async function getServerFetchOptions(additionalOptions?: RequestInit): Promise<RequestInit> {
    const { cookies } = await import('next/headers');

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    // additionalOptionsのheadersをマージ
    if (additionalOptions?.headers) {
        Object.entries(additionalOptions.headers).forEach(([key, value]) => {
            if (typeof value === 'string') {
                headers[key] = value;
            }
        });
    }

    try {
        const cookieStore = await cookies();
        const authToken = cookieStore.get('auth_token');
        if (authToken) {
            headers['Cookie'] = `auth_token=${authToken.value}`;
        }
    } catch (error) {
        console.error('Failed to get cookies on server side:', error);
    }

    return {
        cache: "no-store",
        credentials: 'include',
        headers,
        ...additionalOptions,
    };
}