"use client";

import { useWatchlist } from "@/components/WatchlistContext";
import { Trash2, LayoutGrid, List as ListIcon, Star, ArrowUpDown, EyeOff, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useMemo } from "react";
import { Movie } from "@/lib/movies";
import { MovieDetails } from "@/components/MovieDetails";

type SortOption = "added" | "title" | "year" | "rating";
type ListType = "watchlist" | "hidden";

export default function WatchlistPage() {
    const { watchlist, hiddenMovies, removeFromWatchlist, unhideMovie } = useWatchlist();
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [viewMode, setViewMode] = useState<"grid" | "list">("list"); // Default to list for better data view
    const [sortBy, setSortBy] = useState<SortOption>("added");
    const [activeTab, setActiveTab] = useState<ListType>("watchlist");

    const activeList = activeTab === "watchlist" ? watchlist : hiddenMovies;

    const sortedList = useMemo(() => {
        const list = [...activeList];
        switch (sortBy) {
            case "title":
                return list.sort((a, b) => a.title.localeCompare(b.title));
            case "year":
                return list.sort((a, b) => b.year - a.year); // Newest first
            case "rating":
                return list.sort((a, b) => b.rating - a.rating); // Highest rated first
            default:
                return list; // Keep original order (added order)
        }
    }, [activeList, sortBy]);

    return (
        <main className="min-h-screen pt-32 px-4 sm:px-8 pb-8 bg-gray-950 text-white">
            {/* Header Section */}
            <header className="max-w-7xl mx-auto mb-8">
                <div className="flex flex-col gap-6">
                    {/* Top Row: Title & Back Link */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <div className="relative w-10 h-10 md:w-14 md:h-14 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]">
                                <Image
                                    src="/logo.png"
                                    alt="Logo"
                                    fill
                                    className="object-contain"
                                />
                            </div>
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tighter bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
                                {activeTab === "watchlist" ? "Phim Đã Lưu" : "Phim Đã Ẩn"}
                            </h1>
                        </div>
                        <Link
                            href="/"
                            className="text-gray-400 hover:text-white underline underline-offset-4 transition-colors text-sm flex items-center gap-1 w-fit"
                        >
                            &larr; Quay lại chọn phim
                        </Link>
                    </div>

                    {/* Controls Toolbar */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gray-900/50 p-4 rounded-2xl border border-gray-800">
                        {/* Left: Tab Switcher */}
                        <div className="bg-gray-900 p-1 rounded-lg border border-gray-800 flex self-start">
                            <button
                                onClick={() => setActiveTab("watchlist")}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'watchlist'
                                    ? 'bg-red-600 text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                            >
                                Tủ Phim <span className="ml-1 opacity-70 text-xs">({watchlist.length})</span>
                            </button>
                            <button
                                onClick={() => setActiveTab("hidden")}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'hidden'
                                    ? 'bg-gray-700 text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                            >
                                <EyeOff size={14} />
                                Đã ẩn <span className="ml-1 opacity-70 text-xs">({hiddenMovies.length})</span>
                            </button>
                        </div>

                        {/* Right: Sort & View (Only show if list has items) */}
                        {activeList.length > 0 && (
                            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                                {/* Sort */}
                                <div className="flex items-center gap-2 bg-gray-900 px-3 py-2 rounded-lg border border-gray-800 flex-grow md:flex-grow-0">
                                    <ArrowUpDown size={16} className="text-gray-500" />
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                                        className="bg-transparent text-sm text-gray-300 outline-none cursor-pointer hover:text-white appearance-none pr-8 w-full md:w-auto"
                                    >
                                        <option value="added" className="bg-gray-900">Mới thêm</option>
                                        <option value="title" className="bg-gray-900">Tên phim (A-Z)</option>
                                        <option value="year" className="bg-gray-900">Năm (Mới nhất)</option>
                                        <option value="rating" className="bg-gray-900">Đánh giá (Cao nhất)</option>
                                    </select>
                                </div>

                                {/* View Switcher */}
                                <div className="flex bg-gray-900 rounded-lg p-1 border border-gray-800 shrink-0">
                                    <button
                                        onClick={() => setViewMode("grid")}
                                        className={`p-2 rounded-md transition-all ${viewMode === "grid" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-300"}`}
                                        title="Xem lưới"
                                    >
                                        <LayoutGrid size={20} />
                                    </button>
                                    <button
                                        onClick={() => setViewMode("list")}
                                        className={`p-2 rounded-md transition-all ${viewMode === "list" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-300"}`}
                                        title="Xem danh sách"
                                    >
                                        <ListIcon size={20} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Empty State */}
            {activeList.length === 0 ? (
                <div className="max-w-7xl mx-auto flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-800 rounded-3xl h-80 bg-gray-900/20">
                    <p className="text-gray-500 text-xl mb-4">
                        {activeTab === "watchlist" ? "Tủ phim của bạn đang trống." : "Bạn chưa ẩn phim nào cả."}
                    </p>
                    {activeTab === "watchlist" && (
                        <Link
                            href="/"
                            className="px-6 py-3 bg-red-600 rounded-full text-white font-semibold hover:bg-red-700 transition shadow-lg shadow-red-600/20"
                        >
                            + Thêm phim ngay
                        </Link>
                    )}
                </div>
            ) : (
                <div className="max-w-7xl mx-auto">
                    {/* Content Grid/List */}
                    {viewMode === "grid" ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in fade-in duration-500">
                            {sortedList.map((movie) => (
                                <div
                                    key={movie.id}
                                    onClick={() => setSelectedMovie(movie)}
                                    className="relative group bg-gray-900 rounded-xl overflow-hidden shadow-lg border border-gray-800 transition-transform hover:-translate-y-1 cursor-pointer"
                                >
                                    <div className="relative aspect-[2/3] w-full">
                                        <Image
                                            src={movie.image}
                                            alt={movie.title}
                                            fill
                                            className="object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (activeTab === "watchlist") {
                                                        removeFromWatchlist(movie.id);
                                                    } else {
                                                        unhideMovie(movie.id);
                                                    }
                                                }}
                                                className={`p-3 text-white rounded-full transition-transform hover:scale-110 shadow-xl ${activeTab === "watchlist" ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
                                                    }`}
                                                title={activeTab === "watchlist" ? "Xóa khỏi tủ phim" : "Khôi phục phim"}
                                            >
                                                {activeTab === "watchlist" ? <Trash2 size={24} /> : <RotateCcw size={24} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <h2 className="font-bold truncate text-sm sm:text-base">{movie.title}</h2>
                                        <div className="flex justify-between items-center mt-2 text-xs sm:text-sm text-gray-400">
                                            <span>{movie.year}</span>
                                            <span className="flex items-center gap-1 text-yellow-500">★ {movie.rating}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3 animate-in fade-in duration-500">
                            {/* List Header */}
                            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 text-xs text-gray-500 uppercase font-semibold bg-gray-900/50 rounded-t-xl border-b border-gray-800">
                                <div className="col-span-12 md:col-span-6">Phim</div>
                                <div className="col-span-2 text-center cursor-pointer hover:text-white transition-colors" onClick={() => setSortBy('year')}>Năm</div>
                                <div className="col-span-2 text-center cursor-pointer hover:text-white transition-colors" onClick={() => setSortBy('rating')}>Đánh giá</div>
                                <div className="col-span-2 text-right">Thao tác</div>
                            </div>

                            {/* List Items */}
                            {sortedList.map((movie) => (
                                <div
                                    key={movie.id}
                                    onClick={() => setSelectedMovie(movie)}
                                    className="group grid grid-cols-12 gap-4 items-center bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 transition-all cursor-pointer shadow-sm hover:shadow-md hover:border-gray-700"
                                >
                                    {/* Movie Info */}
                                    <div className="col-span-8 md:col-span-6 flex items-center gap-4">
                                        <div className="relative w-12 h-16 sm:w-14 sm:h-20 flex-shrink-0 rounded-md overflow-hidden bg-gray-800 shadow-sm group-hover:scale-105 transition-transform">
                                            <Image
                                                src={movie.image}
                                                alt={movie.title}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-white text-sm sm:text-lg truncate pr-2 group-hover:text-red-400 transition-colors">{movie.title}</h3>
                                            <div className="flex flex-wrap gap-1 mt-1.5">
                                                {movie.genre.slice(0, 3).map((g) => (
                                                    <span key={g} className="text-[10px] sm:text-xs px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full border border-gray-700">
                                                        {g}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Year */}
                                    <div className="col-span-2 hidden md:flex items-center justify-center text-gray-400 font-medium">
                                        {movie.year}
                                    </div>

                                    {/* Rating */}
                                    <div className="col-span-2 hidden md:flex items-center justify-center">
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${movie.rating >= 8 ? "bg-green-900/20 text-green-400 border-green-900" : movie.rating >= 6 ? "bg-yellow-900/20 text-yellow-400 border-yellow-900" : "bg-red-900/20 text-red-400 border-red-900"}`}>
                                            {movie.rating}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="col-span-4 md:col-span-2 flex items-center justify-end gap-2">
                                        {/* Mobile Stats Shortcoded */}
                                        <div className="md:hidden flex flex-col items-end text-xs text-gray-500 mr-2 gap-1">
                                            <span className={`font-bold ${movie.rating >= 7 ? "text-green-400" : "text-yellow-400"}`}>{movie.rating}</span>
                                            <span>{movie.year}</span>
                                        </div>

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (activeTab === "watchlist") {
                                                    removeFromWatchlist(movie.id);
                                                } else {
                                                    unhideMovie(movie.id);
                                                }
                                            }}
                                            className={`p-2 rounded-full transition-colors border border-transparent ${activeTab === "watchlist"
                                                ? "text-gray-500 hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20"
                                                : "text-gray-500 hover:text-green-500 hover:bg-green-500/10 hover:border-green-500/20"
                                                }`}
                                            title={activeTab === "watchlist" ? "Xóa" : "Bỏ ẩn"}
                                        >
                                            {activeTab === "watchlist" ? <Trash2 size={18} /> : <RotateCcw size={18} />}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Movie Details Modal */}
            {selectedMovie && (
                <MovieDetails
                    movie={selectedMovie}
                    onClose={() => setSelectedMovie(null)}
                />
            )}
        </main>
    );
}
