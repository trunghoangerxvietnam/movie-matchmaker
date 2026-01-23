"use client";

import { Movie } from "@/lib/movies";
import { MotionValue, motion, useTransform } from "framer-motion";
import { Star } from "lucide-react";
import Image from "next/image";

interface MovieCardProps {
    movie: Movie;
    style?: {
        x: MotionValue<number>;
        rotate: MotionValue<number>;
        opacity: MotionValue<number>;
    };
    drag?: boolean | "x" | "y";
    dragConstraints?: React.RefObject<Element> | { top?: number; right?: number; bottom?: number; left?: number };
    onDragEnd?: (event: any, info: any) => void;
}

export function MovieCard({
    movie,
    style,
    drag,
    dragConstraints,
    onDragEnd,
    onTap,
    ...props
}: MovieCardProps & { onTap?: () => void;[key: string]: any }) {
    // If style isn't provided (e.g. for the card behind the top one), we use defaults
    // But usually the parent SwipeDeck will provide these for the active card.

    return (
        <motion.div
            {...props}
            style={style as any}
            drag={drag}
            dragConstraints={dragConstraints}
            onDragEnd={onDragEnd}
            onTap={onTap}
            className="absolute h-[600px] w-[350px] cursor-grab rounded-3xl bg-gray-800 shadow-xl overflow-hidden touch-none active:cursor-grabbing border border-gray-700"
            whileTap={{ scale: 1.05 }}
        >
            {/* Image Container */}
            <div className="relative h-3/4 w-full">
                <Image
                    src={movie.image}
                    alt={movie.title}
                    fill
                    className="object-cover pointer-events-none"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60" />
            </div>

            {/* Info Container */}
            <div className="flex h-1/4 flex-col justify-between p-6 bg-gray-800">
                <div>
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white truncate pr-2">{movie.title}</h2>
                        <span className="text-gray-400 text-sm">{movie.year}</span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1 mb-2 truncate">{movie.genre.join(", ")}</p>
                </div>

                <div className="flex items-center gap-1 text-yellow-400">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="font-semibold">{movie.rating}</span>
                </div>
            </div>

            {/* Overlay indicators for swipe (Optional polish) */}
            <motion.div
                style={{ opacity: style?.opacity }} // This logic needs to be inverted or separate in parent really, but simplistic here
                className="absolute top-10 left-10 -rotate-12 border-4 border-green-500 rounded-lg px-4 py-2 text-green-500 font-bold text-4xl opacity-0 pointer-events-none"
            >
                LIKE
            </motion.div>
            <motion.div
                // Logic for 'NOPE' would need negative x transform check usually
                className="absolute top-10 right-10 rotate-12 border-4 border-red-500 rounded-lg px-4 py-2 text-red-500 font-bold text-4xl opacity-0 pointer-events-none"
            >
                NOPE
            </motion.div>

        </motion.div>
    );
}
