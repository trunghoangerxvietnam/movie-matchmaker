"use client";

import { Movie } from "@/lib/movies";
import { X, Calendar, Star } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface MovieDetailsProps {
    movie: Movie | null;
    onClose: () => void;
}


export function MovieDetails({ movie, onClose }: MovieDetailsProps) {
    const [credits, setCredits] = useState<{ director: string; cast: { name: string; image: string; character: string }[] } | null>(null);
    const [trailerKey, setTrailerKey] = useState<string | null>(null);
    const [showTrailer, setShowTrailer] = useState(false);

    useEffect(() => {
        if (movie) {
            // Reset state
            setCredits(null);
            setTrailerKey(null);
            setShowTrailer(false);

            // Fetch Credits
            if (movie.director && movie.cast && movie.cast.length > 0 && typeof movie.cast[0] !== 'string') {
                setCredits({ director: movie.director, cast: movie.cast as any });
            } else {
                import("@/lib/actions").then(({ getMovieCreditsAction }) => {
                    getMovieCreditsAction(movie.id).then((data) => {
                        if (data) setCredits(data);
                    });
                });
            }

            // Fetch Trailer
            import("@/lib/actions").then(({ getMovieVideosAction }) => {
                getMovieVideosAction(movie.id).then((key) => {
                    if (key) setTrailerKey(key);
                });
            });
        }
    }, [movie]);

    if (!movie) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-2xl bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-800 max-h-[90vh] overflow-y-auto scrollbar-hide"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-20 p-2 bg-black/50 rounded-full hover:bg-black/70 transition"
                    >
                        <X className="text-white" size={24} />
                    </button>

                    <div className="relative h-64 sm:h-80 w-full bg-black group" onClick={() => trailerKey && setShowTrailer(true)}>
                        {!showTrailer ? (
                            <>
                                <Image
                                    src={movie.image}
                                    alt={movie.title}
                                    fill
                                    className={`object-cover ${trailerKey ? 'cursor-pointer' : ''}`}
                                />
                                <div className={`absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 ${trailerKey ? 'cursor-pointer' : ''}`}>
                                    {trailerKey && (
                                        <div className="bg-red-600 rounded-full p-3 shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-play"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                                        </div>
                                    )}
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent pointer-events-none" />
                            </>
                        ) : (
                            <iframe
                                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                                title="YouTube video player"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full border-none"
                            ></iframe>
                        )}
                    </div>

                    <div className="p-6 sm:p-8">
                        <h2 className="text-3xl font-bold text-white mb-2">{movie.title}</h2>

                        <div className="flex flex-wrap gap-4 items-center text-sm text-gray-400 mb-6">
                            <span className="flex items-center gap-1">
                                <Calendar size={16} />
                                {movie.year}
                            </span>
                            <span className="flex items-center gap-1 text-yellow-500">
                                <Star size={16} fill="currentColor" />
                                {movie.rating}
                            </span>
                            <div className="flex gap-2">
                                {movie.genre.map((g) => (
                                    <span key={g} className="px-2 py-1 bg-gray-800 rounded-md border border-gray-700 text-xs">
                                        {g}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {trailerKey && !showTrailer && (
                            <button
                                onClick={() => setShowTrailer(true)}
                                className="w-full sm:w-auto px-6 py-3 mb-6 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-play-circle"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></svg>
                                Xem Trailer
                            </button>
                        )}

                        <h3 className="text-xl font-semibold text-white mb-2">Tóm tắt</h3>
                        <p className="text-gray-300 leading-relaxed mb-6">
                            {movie.summary || "Chưa có thông tin tóm tắt cho phim này."}
                        </p>

                        {credits && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Đạo diễn</h3>
                                    <p className="text-white font-medium">{credits.director}</p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Diễn viên chính</h3>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                                        {credits.cast.map((actor, idx) => (
                                            <div key={`${actor.name}-${idx}`} className="flex flex-col items-center text-center">
                                                <div className="relative w-20 h-20 sm:w-24 sm:h-24 mb-2 overflow-hidden rounded-full border-2 border-gray-800 bg-gray-800 shrink-0">
                                                    {actor.image ? (
                                                        <Image
                                                            src={actor.image}
                                                            alt={actor.name}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex items-center justify-center w-full h-full bg-gray-700 text-gray-500 text-xs">
                                                            No IMG
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-white text-sm font-semibold leading-tight mb-1">{actor.name}</p>
                                                <p className="text-gray-500 text-xs">{actor.character}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 flex gap-4">
                            {/* Logic to add/remove from watchlist within modal could be added here */}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence >
    );
}
