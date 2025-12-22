import BasicInfo from "@/app/career/_components/BasicInfo";
import WorkInfoDetail from "@/app/career/_components/WorkInfoDetail";
// import { Metadata } from "next";
import Footer from "@/components/Footer";
import { fetchBasicInfoAPI, fetchWorkExpAPI } from "./careerApi";

// 動的レンダリングを強制（API呼び出しのため）
export const dynamic = "force-dynamic";

// export const metadata: Metadata = {
//     title: "経歴詳細",
// };

export default async function page() {
    const basicInfo = await fetchBasicInfoAPI();
    const workInfo = await fetchWorkExpAPI(0);
    return (
        <div className="max-w-6xl ml-8 px-4 sm:px-6 lg:px-8">
            <div className="mt-10 pl-10 pb-7 pt-10 bg-name-bgcollar text-name-collar font-semibold flex place-items-center">
                <div>
                    <div className="text-2xl ">よねたに　ともひこ</div>
                    <div className="text-7xl mt-4">米谷　智彦</div>
                </div>
                <div className="ml-12">
                    {/* <div className="text-3xl ">
                      32才
                    </div>
                    <div className="text-3xl mt-4">
                      性別：男
                    </div> */}
                </div>
            </div>
            <BasicInfo basicInfo={basicInfo} />
            <WorkInfoDetail workInfo={workInfo} />
            <Footer />
        </div>
    );
}
