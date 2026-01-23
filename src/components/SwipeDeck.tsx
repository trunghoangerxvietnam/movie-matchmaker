"use client";

import { useState } from "react";
import {
    useMotionValue,
    useTransform,
    useAnimation,
    AnimatePresence,
    PanInfo
} from "framer-motion";
import { Movie } from "@/lib/movies";
import { MovieCard } from "./MovieCard";
import { ActionButtons } from "./ActionButtons";
import { useWatchlist } from "./WatchlistContext";
import { MovieDetails } from "./MovieDetails";

interface SwipeDeckProps {
    movies: Movie[];
    onLoadMore?: () => void;
}

export function SwipeDeck({ movies, onLoadMore }: SwipeDeckProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [exitX, setExitX] = useState<number | null>(null);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const { addToWatchlist, hideMovie } = useWatchlist();

    // Motion values for the active card
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5]);

    const handleDragEnd = (event: any, info: PanInfo) => {
        const threshold = 100;
        if (info.offset.x > threshold) {
            swipeRight();
        } else if (info.offset.x < -threshold) {
            swipeLeft();
        }
    };

    const swipeRight = () => {
        setExitX(300); // Fly right
        // Logic for "Saved"
        console.log("Saved movie:", movies[currentIndex].title);
        addToWatchlist(movies[currentIndex]);
        setTimeout(() => advanceCard(), 100); // Slight delay to allow state update before unmount triggers exit
    };

    const swipeLeft = () => {
        setExitX(-300); // Fly left
        // Logic for "Dismissed"
        console.log("Hidden movie:", movies[currentIndex].title);
        hideMovie(movies[currentIndex]);
        setTimeout(() => advanceCard(), 100);
    };

    const advanceCard = () => {
        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        x.set(0);

        // Load more when 5 cards remaining
        if (onLoadMore && nextIndex >= movies.length - 5) {
            onLoadMore();
        }

        // Reset exitX after animation would have completed
        setTimeout(() => setExitX(null), 300);
    };

    // If no more movies
    if (currentIndex >= movies.length) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <h2 className="text-3xl font-bold text-white mb-4">Hết phim rồi!</h2>
                <p className="text-gray-400">Quay lại sau để xem thêm gợi ý nhé.</p>
                <button
                    onClick={() => setCurrentIndex(0)}
                    className="mt-8 px-6 py-3 bg-red-600 rounded-full text-white font-semibold hover:bg-red-700 transition"
                >
                    Làm mới danh sách
                </button>
            </div>
        );
    }

    const currentMovie = movies[currentIndex];
    // Next movie for background stack effect
    const nextMovie = movies[currentIndex + 1];

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] w-full max-w-md mx-auto relative">

            <div className="relative h-[600px] w-[350px] mb-4 perspective-1000">
                {/* Background Card (Next Movie) */}
                {nextMovie && (
                    <div className="absolute top-0 left-0 w-full h-full scale-95 opacity-50 translate-y-4 -z-10">
                        <MovieCard movie={nextMovie} />
                    </div>
                )}

                {/* Active Card */}
                <AnimatePresence mode="popLayout">
                    <MovieCard
                        key={currentMovie.id}
                        movie={currentMovie}
                        style={{ x, rotate, opacity }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        onDragEnd={handleDragEnd}
                        onTap={() => setSelectedMovie(currentMovie)}
                        initial={{ scale: 0.95, opacity: 0.5, y: 16 }} // Start from background position
                        animate={{ scale: 1, opacity: 1, y: 0 }}       // Animate to front
                        transition={{ duration: 0.3 }}                 // Smooth transition
                        exit={exitX ? {
                            x: exitX > 0 ? 800 : -800,                 // Fly further away
                            opacity: 0,
                            rotate: exitX > 0 ? 45 : -45,              // More rotation
                            transition: { duration: 0.3 }
                        } : undefined}
                    />
                </AnimatePresence>
            </div>

            <ActionButtons
                onLike={swipeRight}
                onNope={swipeLeft}
                disabled={false}
            />

            <MovieDetails
                movie={selectedMovie}
                onClose={() => setSelectedMovie(null)}
            />
        </div>
    );
}
