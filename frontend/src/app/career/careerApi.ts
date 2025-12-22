import { getApiUrl, getCommonFetchOptions, getClientFetchOptions, getServerFetchOptions } from "@/lib/apiClient";

/**
 * 統一された職歴情報取得関数
 * サーバーコンポーネントとクライアントコンポーネントの両方で使用可能
 */
export async function fetchWorkExpAPI(careerListLength: number = 0) {
    const url = `${getApiUrl()}/top?current_record=${careerListLength + 1}&next_fetch_record=${careerListLength + 2}`;

    // サーバーサイドかクライアントサイドかを自動判別して適切なオプションを取得
    const isServerSide = typeof window === "undefined";
    const options = isServerSide
        ? await getServerFetchOptions({ cache: "no-store" })
        : getClientFetchOptions({ cache: "no-store" });

    return fetch(url, options)
        .then(async (response) => {
            const data = await response.json();

            switch (response.status) {
                case 200:
                    return {
                        status: 200,
                        message: "経歴情報の取得に成功しました",
                        data: data,
                    };
                case 401:
                    return {
                        status: 401,
                        message: "認証が必要です",
                        data: { work_experience: [] },
                    };
                case 404:
                    return {
                        status: 404,
                        message: "経歴情報が見つかりません",
                        data: { work_experience: [] },
                    };
                default:
                    return {
                        status: response.status,
                        message: `エラーが発生しました (${response.status})`,
                        data: { work_experience: [] },
                    };
            }
        })
        .catch((error) => {
            return {
                status: 500,
                message: "ネットワークエラーが発生しました",
                data: { work_experience: [] },
            };
        });
}

/**
 * 基本情報を取得する関数
 * サーバーコンポーネントとクライアントコンポーネントの両方で使用可能
 */
export async function fetchBasicInfoAPI() {
    // サーバーサイドかクライアントサイドかを自動判別して適切なオプションを取得
    const isServerSide = typeof window === "undefined";
    const options = isServerSide ? await getServerFetchOptions() : getClientFetchOptions();

    return fetch(`${getApiUrl()}/get-basic-info`, options)
        .then(async (response) => {
            const data = await response.json();

            switch (response.status) {
                case 200:
                    return {
                        status: 200,
                        message: "基本情報の取得に成功しました",
                        data: data,
                    };
                case 401:
                    return {
                        status: 401,
                        message: "認証が必要です",
                        data: [],
                    };
                case 404:
                    return {
                        status: 404,
                        message: "基本情報が見つかりません",
                        data: [],
                    };
                default:
                    return {
                        status: response.status,
                        message: `エラーが発生しました (${response.status})`,
                        data: [],
                    };
            }
        })
        .catch((error) => {
            return {
                status: 500,
                message: "ネットワークエラーが発生しました",
                data: [],
            };
        });
}
