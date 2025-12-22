"use client";

import { WorkExperienceItem } from "@/types/career";
import { calculateDuration } from "@/lib/careerUtils";

interface WorkInfoProps {
    careerList: WorkExperienceItem[];
}

/**
 * 職歴一覧表示コンポーネント
 *
 * ベストプラクティス:
 * - TypeScript完全対応
 * - アクセシビリティ対応
 * - レスポンシブデザイン
 * - セマンティックHTML
 */
export default function WorkInfo({ careerList }: WorkInfoProps) {
    if (!careerList || careerList.length === 0) {
        return null;
    }

    return (
        <div className="space-y-8">
            {careerList.map((experience, index) => (
                <WorkExperienceCard key={experience.projectNo} experience={experience} index={index} />
            ))}
        </div>
    );
}

/**
 * 個別の職歴カードコンポーネント
 */
function WorkExperienceCard({ experience, index }: { experience: WorkExperienceItem; index: number }) {
    const duration = calculateDuration(experience.participateDate, experience.leaveDate);

    return (
        <article className="ml-2" aria-labelledby={`project-title-${experience.projectNo}`}>
            {/* プロジェクトヘッダー */}
            <header className="mb-4">
                <h2
                    id={`project-title-${experience.projectNo}`}
                    className="text-2xl font-semibold text-custom-black break-words"
                >
                    {experience.projectTitle}
                    <span className="text-xl font-normal text-gray-600 ml-2">{experience.memberHeadcount}名</span>
                </h2>
                <div className="text-gray-700 mt-1 text-xl">
                    <time dateTime={experience.participateDate}>{experience.participateDate}</time>
                    {" ～ "}
                    <time dateTime={experience.leaveDate}>{experience.leaveDate}</time>
                    <span className="font-medium ml-2">（{duration}）</span>
                </div>
            </header>

            {/* プロジェクト詳細 */}
            <div className="flex flex-col lg:flex-row px-7 py-6 text-custom-black bg-custom-green border-2 border-lime-500 rounded-3xl shadow-sm">
                {/* 技術情報セクション */}
                <section className="w-full lg:w-2/5 mb-6 lg:mb-0">
                    <h3 className="text-dark-green text-base font-semibold mb-3">開発言語・ツールなど</h3>

                    <dl className="text-base space-y-2">
                        {/* メイン言語 */}
                        {experience.programLanguage && (
                            <div>
                                <dt className="font-semibold inline">メイン言語：</dt>
                                <dd className="inline ml-1">{experience.programLanguage}</dd>
                            </div>
                        )}

                        {/* ツール一覧 */}
                        {experience.tools.map((tool, toolIndex) => (
                            <div key={toolIndex}>
                                <dt className="font-semibold inline">{tool.category}：</dt>
                                <dd className="inline ml-1">{tool.tools}</dd>
                            </div>
                        ))}
                    </dl>

                    {/* 担当工程 */}
                    {experience.workKind && (
                        <div className="mt-4">
                            <h4 className="text-dark-green font-semibold text-base">担当工程</h4>
                            <p className="text-base mt-1">{experience.workKind}</p>
                        </div>
                    )}
                </section>

                {/* 作業内容セクション */}
                <section className="w-full lg:w-3/5 lg:ml-10 lg:pl-6 lg:border-l-2 lg:border-dark-green">
                    <h3 className="text-dark-green text-base font-semibold mb-3">作業内容</h3>
                    <div className="text-sm whitespace-pre-wrap leading-relaxed" style={{ wordBreak: "break-word" }}>
                        {experience.projectContent}
                    </div>
                </section>
            </div>
        </article>
    );
}
