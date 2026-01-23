"use client";


import { useWatchlist } from "@/components/WatchlistContext";
import { Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Movie } from "@/lib/movies";
import { MovieDetails } from "@/components/MovieDetails";

export default function WatchlistPage() {
    const { watchlist, removeFromWatchlist } = useWatchlist();
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

    return (
        <main className="min-h-screen p-8 bg-gray-950 text-white">
            <header className="mb-12 text-center">
                <h1 className="text-3xl font-extrabold tracking-tighter bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent mb-4">
                    Danh sách Phim của bạn
                </h1>
                <Link
                    href="/"
                    className="text-gray-400 hover:text-white underline underline-offset-4 transition-colors"
                >
                    &larr; Quay lại chọn phim
                </Link>
            </header>

            {watchlist.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-800 rounded-3xl">
                    <p className="text-gray-500 text-xl mb-4">Chưa lưu phim nào cả.</p>
                    <Link
                        href="/"
                        className="px-6 py-3 bg-red-600 rounded-full text-white font-semibold hover:bg-red-700 transition"
                    >
                        Khám phá ngay
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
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
                                <h2 className="font-bold truncate">{movie.title}</h2>
                                <div className="flex justify-between items-center mt-2 text-sm text-gray-400">
                                    <span>{movie.year}</span>
                                    <span className="text-yellow-500">★ {movie.rating}</span>
                                </div>
                            </div>
                        </div>
                    ))}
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
