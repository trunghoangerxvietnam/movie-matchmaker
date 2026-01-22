"use client";

import { Movie } from "@/lib/movies";
import { supabase } from "@/lib/supabase";
import { createContext, useContext, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";

interface WatchlistContextType {
    watchlist: Movie[];
    addToWatchlist: (movie: Movie) => void;
    removeFromWatchlist: (movieId: number) => void;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
    const [watchlist, setWatchlist] = useState<Movie[]>([]);
    const [user, setUser] = useState<User | null>(null);

    // Monitor auth state
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchSupabaseWatchlist(session.user.id);
            } else {
                loadLocalStorage();
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            const currentUser = session?.user ?? null;
            setUser(currentUser);
            if (currentUser) {
                // If we just logged in, maybe we should merge local watchlist? 
                // For simplicity now, we just fetch remote. (Merging is a nice-to-have optimization)
                fetchSupabaseWatchlist(currentUser.id);
            } else {
                // Logged out
                setWatchlist([]); // Clear sensitive data or Re-load local? Let's just clear for security/simplicity logic.
                loadLocalStorage();
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const loadLocalStorage = () => {
        const saved = localStorage.getItem("movie-matchmaker-watchlist");
        if (saved) {
            try {
                setWatchlist(JSON.parse(saved));
            } catch (e) {
                console.error(e);
            }
        }
    };

    const fetchSupabaseWatchlist = async (userId: string) => {
        const { data, error } = await supabase
            .from('watchlist')
            .select('*')
            .eq('user_id', userId);

        if (error) {
            console.error("Error fetching watchlist:", error);
            return;
        }

        if (data) {
            // Assuming 'movie_data' column holds the JSON of the movie
            const movies = data.map((row: any) => row.movie_data as Movie);
            setWatchlist(movies);
        }
    };

    const addToWatchlist = async (movie: Movie) => {
        // 1. Optimistic update
        setWatchlist((prev) => {
            if (prev.some((m) => m.id === movie.id)) return prev;
            return [...prev, movie];
        });

        // 2. Persist
        if (user) {
            // DB
            const { error } = await supabase.from('watchlist').upsert({
                user_id: user.id,
                movie_id: movie.id,
                movie_data: movie, // JSONB
            });
            if (error) console.error("Error adding to DB:", error);
        } else {
            // Local
            const current = getLocalWatchlist();
            if (!current.some((m) => m.id === movie.id)) {
                const updated = [...current, movie];
                localStorage.setItem("movie-matchmaker-watchlist", JSON.stringify(updated));
            }
        }
    };

    const removeFromWatchlist = async (movieId: number) => {
        // 1. Optimistic update
        setWatchlist((prev) => prev.filter((m) => m.id !== movieId));

        // 2. Persist
        if (user) {
            const { error } = await supabase
                .from('watchlist')
                .delete()
                .eq('user_id', user.id)
                .eq('movie_id', movieId);
            if (error) console.error("Error removing from DB:", error);
        } else {
            const current = getLocalWatchlist();
            const updated = current.filter((m) => m.id !== movieId);
            localStorage.setItem("movie-matchmaker-watchlist", JSON.stringify(updated));
        }
    };

    const getLocalWatchlist = (): Movie[] => {
        const saved = localStorage.getItem("movie-matchmaker-watchlist");
        return saved ? JSON.parse(saved) : [];
    };

    return (
        <WatchlistContext.Provider value={{ watchlist, addToWatchlist, removeFromWatchlist }}>
            {children}
        </WatchlistContext.Provider>
    );
}

export function useWatchlist() {
    const context = useContext(WatchlistContext);
    if (context === undefined) {
        throw new Error("useWatchlist must be used within a WatchlistProvider");
    }
    return context;
}
