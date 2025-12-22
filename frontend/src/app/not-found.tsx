import { Button } from "flowbite-react";
import Link from "next/link";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4">
            <div className="text-center max-w-md mx-auto">
                {/* 404 Number */}
                <div className="text-6xl md:text-8xl font-bold text-indigo-600 mb-4">404</div>

                {/* Error Message */}
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-4">ページが見つかりません</h1>

                <p className="text-gray-600 mb-8 leading-relaxed">
                    URLをご確認いただくか、下記のボタンからログインページに戻ってください。
                </p>

                {/* Icon */}
                <div className="text-6xl mb-8">🔍</div>

                {/* Return Button */}
                <div className="flex justify-center">
                    <Link href="/login">
                        <Button
                            size="lg"
                            className="bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 text-white font-medium rounded-lg px-8 py-3 transition-all duration-300 transform hover:scale-105"
                        >
                            ログインページに戻る
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
