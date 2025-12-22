export default function Footer() {
    const now = new Date();
    const year = now.getFullYear();

    return (
        <footer className="w-full bg-gray-50 border-t border-gray-200 mt-16">
            <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center justify-center space-y-4 sm:flex-row sm:justify-between sm:space-y-0">
                    <div className="text-center sm:text-left">
                        <p className="text-sm text-gray-600">© {year} Yonetani Tomohiko. All rights reserved.</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
