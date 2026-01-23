"use client";

import { useState, useRef, useImperativeHandle, forwardRef } from "react";
import {
    useMotionValue,
    useTransform,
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

// Interface for the ref to control the active card
export interface SwipeableCardRef {
    triggerSwipe: (direction: "left" | "right") => void;
}

interface SwipeableMovieProps {
    movie: Movie;
    onSwipeComplete: (direction: "left" | "right", movie: Movie) => void;
    onTap: () => void;
}

// Inner component that manages its own motion state
const SwipeableMovie = forwardRef<SwipeableCardRef, SwipeableMovieProps>(
    ({ movie, onSwipeComplete, onTap }, ref) => {
        const x = useMotionValue(0);
        const rotate = useTransform(x, [-200, 200], [-25, 25]);
        const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5]);

        // Internal state for programmatic exit animation
        const [exitDirection, setExitDirection] = useState<"left" | "right" | null>(null);

        useImperativeHandle(ref, () => ({
            triggerSwipe: (direction) => {
                setExitDirection(direction);
                setTimeout(() => {
                    onSwipeComplete(direction, movie);
                }, 200); // Wait for exit animation to start
            }
        }));

        const handleDragEnd = (event: any, info: PanInfo) => {
            const threshold = 100;
            if (info.offset.x > threshold) {
                setExitDirection("right");
                setTimeout(() => onSwipeComplete("right", movie), 200);
            } else if (info.offset.x < -threshold) {
                setExitDirection("left");
                setTimeout(() => onSwipeComplete("left", movie), 200);
            }
        };

        // Determine exit animation props based on direction
        const exitProps = exitDirection ? {
            x: exitDirection === "right" ? 800 : -800,
            opacity: 0,
            rotate: exitDirection === "right" ? 45 : -45,
            transition: { duration: 0.3 }
        } : undefined;

        return (
            <MovieCard
                movie={movie}
                style={{ x, rotate, opacity }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                onTap={onTap}
                // Entry animation
                initial={{ scale: 0.95, opacity: 0.5, y: 16 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                // Exit animation
                exit={exitProps}
            />
        );
    }
);

SwipeableMovie.displayName = "SwipeableMovie";

export function SwipeDeck({ movies, onLoadMore }: SwipeDeckProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const { addToWatchlist, hideMovie } = useWatchlist();

    // Ref to the currently active card to trigger swipes
    const activeCardRef = useRef<SwipeableCardRef>(null);

    const handleSwipeComplete = (direction: "left" | "right", movie: Movie) => {
        if (direction === "right") {
            console.log("Saved movie:", movie.title);
            addToWatchlist(movie);
        } else {
            console.log("Hidden movie:", movie.title);
            hideMovie(movie);
        }

        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);

        if (onLoadMore && nextIndex >= movies.length - 5) {
            onLoadMore();
        }
    };

    // Button handlers
    const onLike = () => {
        activeCardRef.current?.triggerSwipe("right");
    };

    const onNope = () => {
        activeCardRef.current?.triggerSwipe("left");
    };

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
                    <SwipeableMovie
                        key={currentMovie.id}
                        ref={activeCardRef}
                        movie={currentMovie}
                        onTap={() => setSelectedMovie(currentMovie)}
                        onSwipeComplete={handleSwipeComplete}
                    />
                </AnimatePresence>
            </div>

            <ActionButtons
                onLike={onLike}
                onNope={onNope}
                disabled={false}
            />

            <MovieDetails
                movie={selectedMovie}
                onClose={() => setSelectedMovie(null)}
            />
        </div>
    );
}
