"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

interface CareerLayoutProps {
    children: ReactNode;
}

export default function CareerLayout({ children }: CareerLayoutProps) {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    useEffect(() => {
        const checkAuth = () => {
            // Cookieまたは localStorage をチェック
            let hasAuth = false;

            // Cookie チェック
            if (document.cookie.includes("auth_token")) {
                hasAuth = true;
            }

            // LocalStorage チェック
            if (!hasAuth) {
                const token = localStorage.getItem('auth_token');
                const expires = localStorage.getItem('auth_token_expires');

                if (token && expires && Date.now() < parseInt(expires)) {
                    hasAuth = true;
                } else {
                    localStorage.removeItem('auth_token');
                    localStorage.removeItem('auth_token_expires');
                }
            }

            if (hasAuth) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
                router.push("/login");
            }
        };

        checkAuth();
    }, [router]);

    // 認証状態が未確定の場合
    if (isAuthenticated === null) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg">認証確認中...</div>
            </div>
        );
    }

    // 認証済みの場合のみchildren表示
    if (isAuthenticated) {
        return <>{children}</>;
    }

    // 未認証の場合は何も表示しない（リダイレクト処理中）
    return null;
}
