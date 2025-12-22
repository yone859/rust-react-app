"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AuthGuardProps {
    children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    useEffect(() => {
        // クライアントサイドでの認証チェック
        const checkAuth = async () => {
            try {
                const response = await fetch("/api/auth/check", {
                    credentials: "include",
                    cache: "no-store",
                });

                if (response.ok) {
                    setIsAuthenticated(true);
                } else {
                    console.log("認証チェック失敗：", response.status);
                    setIsAuthenticated(false);
                    router.push("/login");
                }
            } catch (error) {
                console.error("認証チェックエラー：", error);
                // API呼び出しに失敗した場合はCookieの存在をチェック
                if (document.cookie.includes("auth_token")) {
                    setIsAuthenticated(true);
                } else {
                    setIsAuthenticated(false);
                    router.push("/login");
                }
            }
        };

        checkAuth();
    }, [router]);

    // 認証状態が未確定の場合はロード中表示
    if (isAuthenticated === null) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg">認証確認中...</div>
            </div>
        );
    }

    // 認証済みの場合のみ子コンポーネントを表示
    if (isAuthenticated) {
        return <>{children}</>;
    }

    // 未認証の場合は何も表示しない（リダイレクト処理中）
    return null;
}