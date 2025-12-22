import { Button } from "flowbite-react";
import Link from "next/link";

export default function Home() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
            <div className="text-center max-w-4xl mx-auto">
                {/* メインタイトル */}
                <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6">
                    Y.T Portfolio
                    <span className="block text-lg md:text-xl text-gray-600 mt-2 font-normal">
                        Developer & Engineer
                    </span>
                </h1>

                {/* 説明文 */}
                <p className="text-lg text-gray-600 mb-12 leading-relaxed max-w-2xl mx-auto">
                    ソフトウェア開発に関するプロジェクト、スキル、経験を
                    <br />
                    まとめたポートフォリオサイトです。
                </p>

                {/* メニューカード */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-8">
                    {/* 業務経歴カード */}
                    <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow duration-300">
                        <div className="text-5xl mb-6">💼</div>
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">業務経歴</h2>
                        <p className="text-gray-600 mb-8">
                            これまでの業務プロジェクト、使用技術、
                            <br />
                            担当工程などの詳細を確認できます
                        </p>
                        <Link href="/career">
                            <Button
                                size="lg"
                                className="w-full bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 text-white font-medium rounded-lg transition-all duration-300"
                            >
                                詳細を見る
                            </Button>
                        </Link>
                    </div>

                    {/* 筋トレ記録カード */}
                    <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow duration-300">
                        <div className="text-5xl mb-6">💪</div>
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">筋トレ記録</h2>
                        <p className="text-gray-600 mb-8">
                            日々のトレーニング実施状況を
                            <br />
                            記録・管理します
                        </p>
                        <Button
                            size="lg"
                            disabled
                            className="w-full bg-gray-400 text-white font-medium rounded-lg cursor-not-allowed"
                        >
                            作成中
                        </Button>
                    </div>
                </div>

                {/* 追加情報 */}
                <div className="text-sm text-gray-500">
                    <p>各機能はモダンな技術スタックで構築されています</p>
                    <p className="mt-1">React, Next.js, TypeScript, Rust</p>
                </div>
            </div>
        </div>
    );
}
