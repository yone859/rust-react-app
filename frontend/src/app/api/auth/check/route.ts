import { getApiUrl, getServerFetchOptions } from "@/lib/apiClient";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        // バックエンドの認証チェックエンドポイントを呼び出し
        const options = await getServerFetchOptions();

        const response = await fetch(`${getApiUrl()}/auth/check`, options);

        if (response.ok) {
            return NextResponse.json({ authenticated: true }, { status: 200 });
        } else {
            return NextResponse.json({ authenticated: false }, { status: 401 });
        }
    } catch (error) {
        console.error("認証チェックAPI エラー:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}