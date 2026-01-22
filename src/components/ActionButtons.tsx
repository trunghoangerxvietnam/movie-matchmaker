"use client";

import { X, Heart } from "lucide-react";

interface ActionButtonsProps {
    onNope: () => void;
    onLike: () => void;
    disabled?: boolean;
}

export function ActionButtons({ onNope, onLike, disabled }: ActionButtonsProps) {
    return (
        <div className="flex gap-8 mt-8">
            <button
                onClick={onNope}
                disabled={disabled}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-800 border-2 border-red-500 text-red-500 shadow-lg transition-transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Pass"
            >
                <X size={32} strokeWidth={3} />
            </button>

            <button
                onClick={onLike}
                disabled={disabled}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-800 border-2 border-green-500 text-green-500 shadow-lg transition-transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Like"
            >
                <Heart size={32} strokeWidth={3} fill="currentColor" className="fill-green-500/10" />
            </button>
        </div>
    );
}
