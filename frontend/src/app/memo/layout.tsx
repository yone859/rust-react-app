import { requireAuth } from "@/lib/auth";
import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
    title: "メモファイル一時保管",
};

export default async function fileLayout({ children }: { children: ReactNode }) {
    // 認証チェック（トークンがない場合は/loginにリダイレクト）
    await requireAuth();

    return <>{children}</>;
}
