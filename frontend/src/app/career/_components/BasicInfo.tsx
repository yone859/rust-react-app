"use client";

import Qualification from "@/app/career/_components/Qualification";
import SelfIntro from "@/app/career/_components/SelfIntro";
import { useState } from "react";

interface Qualification {
    name: string;
    obtainment_date: string;
}

interface BasicInfoResponse {
    status: number;
    message: string;
    data: any[];
}

interface BasicInfoProps {
    basicInfo: BasicInfoResponse; // APIレスポンス全体を受け取る
}

// createQuali関数を移動
function createQuali(record: any) {
    return {
        name: record.name,
        obtainment_date: record.obtainment_date,
    };
}

export default function BasicInfo({ basicInfo }: BasicInfoProps) {
    // APIレスポンスを加工
    const processedBasicInfo = (() => {
        // APIエラーの場合は空のデータを返す
        if (!basicInfo || basicInfo.status !== 200 || !basicInfo.data || basicInfo.data.length < 2) {
            return {
                self_intro: "",
                qualis: [],
            };
        }

        const self_intro = basicInfo.data[0]?.self_intro || "";
        const qualis = basicInfo.data[1]?.quali
            ? basicInfo.data[1].quali.map((record: any) => createQuali(record))
            : [];

        return {
            self_intro: self_intro,
            qualis: qualis,
        };
    })();

    const [basicInfos, setBasicInfos] = useState(processedBasicInfo);

    return (
        <>
            <div className="mt-10   flex ">
                <SelfIntro selfIntro={basicInfos?.self_intro} key={"self_intro"} />
                <Qualification qualification={basicInfos?.qualis} key={"qualis"} />
            </div>
        </>
    );
}

//importの代わりに下記内容でも実現可能
// function LoadingSpinner() {
//   return (
//     <div className="flex justify-center" aria-label="Now Loading...">
//       <div className="animate-spin h-20 w-20 mt-5 border-8 border-blue-500 rounded-full border-b-transparent"></div>
//     </div>
//   );
// }
