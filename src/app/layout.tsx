import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WatchlistProvider } from "@/components/WatchlistContext";
import Link from "next/link";
import { Film } from "lucide-react";
import { Auth } from "@/components/Auth";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Góc Phim Hay",
  description: "Tuyển tập và lưu trữ những bộ phim hay nhất của bạn",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body
        className={`${inter.className} antialiased`}
      >
        <WatchlistProvider>
          <nav className="fixed top-4 right-4 z-50 flex items-center gap-2">
            <Link href="/watchlist" className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-full text-sm font-medium text-white hover:bg-gray-700 transition shadow-lg border border-gray-700">
              <Film className="w-4 h-4 text-red-500" />
              <span className="hidden sm:inline">Danh sách Phim của bạn</span>
            </Link>
            <Auth />
          </nav>
          {children}
        </WatchlistProvider>
      </body>
    </html>
  );
}
