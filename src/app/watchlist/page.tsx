"use client";

import { useWatchlist } from "@/components/WatchlistContext";
import { Trash2, LayoutGrid, List as ListIcon, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Movie } from "@/lib/movies";
import { MovieDetails } from "@/components/MovieDetails";

export default function WatchlistPage() {
    const { watchlist, removeFromWatchlist } = useWatchlist();
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    return (
        <main className="min-h-screen p-8 bg-gray-950 text-white">
            <header className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tighter bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent mb-2">
                        Danh sách Phim của bạn
                    </h1>
                    <Link
                        href="/"
                        className="text-gray-400 hover:text-white underline underline-offset-4 transition-colors text-sm"
                    >
                        &larr; Quay lại chọn phim
                    </Link>
                </div>

                {watchlist.length > 0 && (
                    <div className="flex bg-gray-900 rounded-lg p-1 border border-gray-800">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-2 rounded-md transition-all ${viewMode === "grid" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-300"}`}
                        >
                            <LayoutGrid size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-md transition-all ${viewMode === "list" ? "bg-gray-800 text-white shadow-sm" : "text-gray-500 hover:text-gray-300"}`}
                        >
                            <ListIcon size={20} />
                        </button>
                    </div>
                )}
            </header>

            {watchlist.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-800 rounded-3xl h-96">
                    <p className="text-gray-500 text-xl mb-4">Chưa lưu phim nào cả.</p>
                    <Link
                        href="/"
                        className="px-6 py-3 bg-red-600 rounded-full text-white font-semibold hover:bg-red-700 transition"
                    >
                        Khám phá ngay
                    </Link>
                </div>
            ) : (
                <>
                    {viewMode === "grid" ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {watchlist.map((movie) => (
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
                                                    removeFromWatchlist(movie.id);
                                                }}
                                                className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-transform hover:scale-110"
                                                title="Xóa khỏi tủ phim"
                                            >
                                                <Trash2 size={24} />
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
                        <div className="flex flex-col gap-4 max-w-5xl mx-auto">
                            {/* Headers */}
                            <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs text-gray-500 uppercase font-semibold">
                                <div className="col-span-6 md:col-span-5">Phim</div>
                                <div className="col-span-2 hidden md:block text-center">Năm</div>
                                <div className="col-span-2 hidden md:block text-center">Đánh giá</div>
                                <div className="col-span-4 md:col-span-3 text-right">Thao tác</div>
                            </div>

                            {watchlist.map((movie) => (
                                <div
                                    key={movie.id}
                                    onClick={() => setSelectedMovie(movie)}
                                    className="group grid grid-cols-12 gap-4 items-center bg-gray-900/50 hover:bg-gray-800 border border-gray-800 rounded-xl p-3 transition-colors cursor-pointer"
                                >
                                    {/* Movie Info */}
                                    <div className="col-span-8 md:col-span-5 flex items-center gap-4">
                                        <div className="relative w-12 h-16 sm:w-16 sm:h-24 flex-shrink-0 rounded-md overflow-hidden bg-gray-800">
                                            <Image
                                                src={movie.image}
                                                alt={movie.title}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-white text-sm sm:text-lg truncate pr-2">{movie.title}</h3>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {movie.genre.slice(0, 2).map((g) => (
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
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${movie.rating >= 8 ? "bg-green-900/30 text-green-400 border-green-800" : movie.rating >= 6 ? "bg-yellow-900/30 text-yellow-400 border-yellow-800" : "bg-red-900/30 text-red-400 border-red-800"}`}>
                                            {movie.rating}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="col-span-4 md:col-span-3 flex items-center justify-end gap-2">
                                        {/* Mobile Stats Shortcoded */}
                                        <div className="md:hidden flex flex-col items-end text-xs text-gray-500 mr-2">
                                            <span className="text-white font-medium">{movie.rating} ★</span>
                                            <span>{movie.year}</span>
                                        </div>

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeFromWatchlist(movie.id);
                                            }}
                                            className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                                            title="Xóa"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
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
