export default function Loading() {
    return (
        <div className="flex justify-center items-center min-h-[200px]" role="status" aria-label="読み込み中">
            <div className="animate-spin h-20 w-20 border-8 border-blue-500 rounded-full border-b-transparent" />
            <span className="sr-only">読み込み中...</span>
        </div>
    );
}
