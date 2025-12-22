import LoginForm from "@/app/login/_components/LoginForm";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "ログイン",
};

export default async function Page() {
    return <LoginForm />;
}
