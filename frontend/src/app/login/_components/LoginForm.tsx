"use client";

import { fetchAuth } from "@/app/login/loginAPI";
import { Button, Card, Label, Spinner, TextInput } from "flowbite-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
    const router = useRouter();
    const [isShowErroeMsg, setIsShowErroeMsg] = useState(false);
    const [ErroeMsg, setErroeMsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const searchParams = useSearchParams();
    const userId = searchParams.get("userId");

    const [form, setForm] = useState({
        login_id: "",
        password: "",
    });

    const handleChange = (e: any) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleLogin = async (event: React.FormEvent) => {
        event.preventDefault(); // デフォルトのフォーム送信動作を防ぐ
        setIsLoading(true);

        const { status, message, token } = await fetchAuth(form);

        if (status === 200) {
            setIsShowErroeMsg(false);

            // バックエンドのSet-Cookieが機能しない場合の手動設定
            if (token) {
                // 既存のauth_tokenがあれば削除（すべてのパスとドメインで削除）
                if (document.cookie.includes("auth_token")) {
                    document.cookie = "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
                    document.cookie = "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.yt-career.com";
                    document.cookie = "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.a.run.app";
                }

                // Cloud Run環境に適したCookie設定
                const expires = new Date();
                expires.setTime(expires.getTime() + (24 * 60 * 60 * 1000)); // 24時間
                document.cookie = `auth_token=${token}; expires=${expires.toUTCString()}; path=/; SameSite=None; Secure`;

                // localStorageにもバックアップとして保存
                localStorage.setItem('auth_token', token);
                localStorage.setItem('auth_token_expires', expires.getTime().toString());
            }

            // 少し待ってからリダイレクト（Cookieの設定を確実にするため）
            setTimeout(() => {
                router.push("/career");
            }, 100);
        } else {
            // ログイン失敗時の処理（401, 500, ネットワークエラーすべて含む）
            setErroeMsg(message);
            setIsShowErroeMsg(true);
        }
        setIsLoading(false);
    };

    return (
        <>
            <Card className="max-w-sm mx-auto mt-20">
                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="login_id" value="Login ID" />
                        </div>
                        <TextInput
                            id="login_id"
                            name="login_id"
                            type="text"
                            defaultValue={userId || ""}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="password" value="Password" />
                        </div>
                        <TextInput id="password" name="password" type="password" onChange={handleChange} />
                    </div>
                    {isShowErroeMsg ? <div className="text-red-500">{ErroeMsg}</div> : null}

                    <Button type="submit" disabled={isLoading}>
                        {!isLoading ? (
                            <span>ログイン</span>
                        ) : (
                            <div className="flex flex-col items-center gap-4">
                                <Spinner size="sm" />
                            </div>
                        )}
                    </Button>
                </form>
            </Card>
        </>
    );
}
