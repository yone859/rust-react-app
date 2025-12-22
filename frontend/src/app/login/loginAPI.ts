export interface LoginForm {
    login_id: string;
    password: string;
}

export interface AuthResponse {
    status: number;
    message: string;
    token?: string;
}

import { getApiUrl, getCommonFetchOptions } from "@/lib/apiClient";

interface ApiResponse {
    message: string;
    token?: string;
}

export async function fetchAuth(form: LoginForm): Promise<AuthResponse> {
    return fetch(`${getApiUrl()}/login`, getCommonFetchOptions({
        method: "POST",
        body: JSON.stringify(form),
    }))
        .then(async (res) => {
            const data: ApiResponse = await res.json();

            switch (res.status) {
                case 200:
                    return {
                        status: 200,
                        message: "ログインに成功しました",
                        token: data.token,
                    };
                case 401:
                    return {
                        status: 401,
                        message: "IDまたはパスワードが間違っています",
                    };
                default:
                    return {
                        status: res.status,
                        message: `エラーが発生しました (${res.status})`,
                    };
            }
        })
        .catch((error) => {
            console.error("Login API error:", error);
            return {
                status: 500,
                message: "ネットワークエラーが発生しました。",
            };
        });
}
