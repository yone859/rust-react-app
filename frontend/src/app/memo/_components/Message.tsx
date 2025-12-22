import React from 'react';

export type MessageType = "success" | "error" | "";

export interface MessageProps {
    message: string;
    type: MessageType;
}

/**
 * メッセージ表示コンポーネント
 * 成功・エラーメッセージを表示する
 */
const Message = ({ message, type }: MessageProps) => {
    if (!message || !type) return null;

    const isError = type === "error";

    return (
        <div className={`mt-4 p-3 rounded-md border ${
            isError
                ? "bg-red-50 border-red-200 text-red-800"
                : "bg-green-50 border-green-200 text-green-800"
        }`}>
            {message}
        </div>
    );
};

export default Message;