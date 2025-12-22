"use client";

import { fetchWorkExpAPI } from "@/app/career/careerApi";
import { WorkExperienceItem, WorkExperienceResponse } from "@/types/career";
import { transformWorkExperience, validateWorkExperience } from "@/lib/careerUtils";
import { useEffect, useMemo, useState } from "react";
import ErrorMessage from "@/components/common/ErrorMessage";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import WorkInfo from "./WorkInfo";

interface WorkInfoDetailProps {
    workInfo: WorkExperienceResponse;
}

/**
 * 職歴詳細表示コンポーネント
 *
 * ベストプラクティス:
 * - TypeScript完全対応
 * - エラーハンドリング
 * - ローディング状態
 * - メモ化によるパフォーマンス最適化
 * - 責任分離（表示とデータ変換を分離）
 */
export default function WorkInfoDetail({ workInfo }: WorkInfoDetailProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [displayedItems, setDisplayedItems] = useState<WorkExperienceItem[]>([]);
    const [hasMore, setHasMore] = useState(false);
    const [isEnd, setIsEnd] = useState(false);

    // 職歴データを変換してメモ化
    const processedWorkExperience = useMemo(() => {
        if (!workInfo || workInfo.status !== 200 || !workInfo.data?.work_experience) {
            return [];
        }

        try {
            return workInfo.data.work_experience
                .filter(validateWorkExperience)
                .map(transformWorkExperience)
                .sort((a, b) => {
                    // 参加日で降順ソート（新しい職歴が上に）
                    const dateA = new Date(a.participateDate.replace(/年|月/g, "-").replace(/日/g, ""));
                    const dateB = new Date(b.participateDate.replace(/年|月/g, "-").replace(/日/g, ""));
                    return dateB.getTime() - dateA.getTime();
                });
        } catch (err) {
            console.error("Error processing work experience data:", err);
            setError("職歴データの処理中にエラーが発生しました");
            return [];
        }
    }, [workInfo]);

    // 初期化処理
    useEffect(() => {
        if (processedWorkExperience.length > 0) {
            const initialItems = processedWorkExperience.slice(0, 2); // 最初は2件表示
            setDisplayedItems(initialItems);
            setHasMore(processedWorkExperience.length > 2);
            setIsEnd(false);
            setError(null);
        } else if (workInfo?.status !== 200) {
            setError(workInfo?.message || "職歴データの取得に失敗しました");
        }
    }, [processedWorkExperience, workInfo]);

    // さらに読み込むボタンの処理
    const loadMoreItems = async () => {
        if (isLoading || isEnd) return;

        setIsLoading(true);

        try {
            // 現在の表示件数を元に続きのデータを取得
            const response = await fetchWorkExpAPI(displayedItems.length);

            if (response.status === 200 && response.data?.work_experience) {
                // 新しいデータを変換して追加
                const newItems = response.data.work_experience
                    .filter(validateWorkExperience)
                    .map(transformWorkExperience);

                if (newItems.length > 0) {
                    setDisplayedItems((prev) => [...prev, ...newItems]);
                    // 取得したデータが2件未満なら、これ以上データがないと判断
                    if (newItems.length < 2) {
                        setIsEnd(true);
                        setHasMore(false);
                    }
                } else {
                    // データが0件ならデータの末尾
                    setIsEnd(true);
                    setHasMore(false);
                }
            } else {
                setError(response.message || "追加データの取得に失敗しました");
                setHasMore(false);
            }
        } catch (err) {
            console.error("Error loading more items:", err);
            setError("追加データの読み込み中にエラーが発生しました");
            setHasMore(false);
        } finally {
            setIsLoading(false);
        }
    };

    // エラー状態
    if (error) {
        return <ErrorMessage message={error} />;
    }

    // データなし状態
    if (processedWorkExperience.length === 0) {
        return (
            <div className="mt-10 text-center text-gray-500">
                <p className="text-lg">職歴情報がありません</p>
                <p className="text-sm mt-2">データが登録されていないか、読み込み中です。</p>
            </div>
        );
    }

    return (
        <div className="mt-10  ">
            {/* セクションヘッダー */}
            <div className="text-3xl text-custom-black font-semibold flex justify-center w-full mb-8">経 験 業 務</div>

            {/* 職歴リスト */}
            <div className="space-y-6 ">
                <WorkInfo careerList={displayedItems} />
            </div>

            {/* さらに読み込むボタン */}
            <div className="flex justify-center mt-8 w-full">
                <button
                    onClick={loadMoreItems}
                    disabled={isLoading || isEnd}
                    className={`
              px-8 py-3 rounded-full text-xl font-semibold border-2 transition-all duration-200
              ${
                  isLoading || isEnd
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed border-gray-300"
                      : "bg-white text-custom-black border-gray-400 hover:bg-gray-50 hover:border-gray-600 active:transform active:scale-95"
              }
            `}
                    aria-label={isLoading ? "読み込み中..." : isEnd ? "データの末尾です" : "さらに職歴を読み込む"}
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <LoadingSpinner size="small" />
                            読み込み中...
                        </span>
                    ) : isEnd ? (
                        "データの末尾です"
                    ) : (
                        "さらに読み込む..."
                    )}
                </button>
            </div>
        </div>
    );
}
