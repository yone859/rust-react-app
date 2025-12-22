import { Metadata, Viewport } from "next";
import { Inconsolata } from "next/font/google";
import { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
    description: "業務経歴 Y.T",
    openGraph: {
        description: "業務経歴をWEB上で閲覧できるようにアプリを制作して掲載しました。",
        images: [],
        title: "業務経歴 Y.T",
    },
    title: {
        default: "業務経歴 Y.T",
        template: "%s | 業務経歴 Y.T",
    },
    twitter: {
        card: "summary_large_image",
    },
};

export const viewport: Viewport = {
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    width: "device-width",
};

const fnt = Inconsolata({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="ja">
            <body className={fnt.className}>{children}</body>
        </html>
    );
}
