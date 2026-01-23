"use client";

import { X, Heart } from "lucide-react";

interface ActionButtonsProps {
    onNope: () => void;
    onLike: () => void;
    disabled?: boolean;
}

export function ActionButtons({ onNope, onLike, disabled }: ActionButtonsProps) {
    return (
        <div className="flex gap-12 mt-4 items-center">
            {/* NOPE Button */}
            <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={onNope}>
                <button
                    disabled={disabled}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-800 border-2 border-red-500 text-red-500 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-red-500/10 group-active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group-hover:shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                    aria-label="Pass"
                >
                    <X size={32} strokeWidth={3} />
                </button>
                <span className="text-red-500 font-bold text-sm tracking-wider opacity-60 group-hover:opacity-100 transition-opacity">NOPE</span>
            </div>

            {/* LOVE IT Button */}
            <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={onLike}>
                <button
                    disabled={disabled}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-800 border-2 border-green-500 text-green-500 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-green-500/10 group-active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group-hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]"
                    aria-label="Like"
                >
                    <Heart size={32} strokeWidth={3} fill="currentColor" className="fill-green-500/10" />
                </button>
                <span className="text-green-500 font-bold text-sm tracking-wider opacity-60 group-hover:opacity-100 transition-opacity">LOVE IT!</span>
            </div>
        </div>
    );
}
