"use client";

import { Movie } from "@/lib/movies";
import { supabase } from "@/lib/supabase";
import { createContext, useContext, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";

interface WatchlistContextType {
    watchlist: Movie[];
    hiddenMovies: Movie[];
    addToWatchlist: (movie: Movie) => void;
    removeFromWatchlist: (movieId: number) => void;
    hideMovie: (movie: Movie) => void;
    unhideMovie: (movieId: number) => void;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
    const [watchlist, setWatchlist] = useState<Movie[]>([]);
    const [hiddenMovies, setHiddenMovies] = useState<Movie[]>([]);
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
            loadHiddenMovies(); // Always load hidden movies from local for now
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            const currentUser = session?.user ?? null;
            setUser(currentUser);
            if (currentUser) {
                fetchSupabaseWatchlist(currentUser.id);
            } else {
                setWatchlist([]);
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

    const loadHiddenMovies = () => {
        const saved = localStorage.getItem("movie-matchmaker-hidden");
        if (saved) {
            try {
                setHiddenMovies(JSON.parse(saved));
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
            const movies = data.map((row: any) => row.movie_data as Movie);
            setWatchlist(movies);
        }
    };

    const addToWatchlist = async (movie: Movie) => {
        // Optimistic update
        setWatchlist((prev) => {
            if (prev.some((m) => m.id === movie.id)) return prev;
            return [...prev, movie];
        });

        // Persist
        if (user) {
            const { error } = await supabase.from('watchlist').upsert({
                user_id: user.id,
                movie_id: movie.id,
                movie_data: movie,
            });
            if (error) console.error("Error adding to DB:", error);
        } else {
            const current = getLocalWatchlist();
            if (!current.some((m) => m.id === movie.id)) {
                const updated = [...current, movie];
                localStorage.setItem("movie-matchmaker-watchlist", JSON.stringify(updated));
            }
        }
    };

    const removeFromWatchlist = async (movieId: number) => {
        setWatchlist((prev) => prev.filter((m) => m.id !== movieId));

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

    const hideMovie = (movie: Movie) => {
        setHiddenMovies(prev => {
            if (prev.some(m => m.id === movie.id)) return prev;
            const updated = [...prev, movie];
            localStorage.setItem("movie-matchmaker-hidden", JSON.stringify(updated));
            return updated;
        });
    };

    const unhideMovie = (movieId: number) => {
        setHiddenMovies(prev => {
            const updated = prev.filter(m => m.id !== movieId);
            localStorage.setItem("movie-matchmaker-hidden", JSON.stringify(updated));
            return updated;
        });
    };

    const getLocalWatchlist = (): Movie[] => {
        const saved = localStorage.getItem("movie-matchmaker-watchlist");
        return saved ? JSON.parse(saved) : [];
    };

    return (
        <WatchlistContext.Provider value={{ watchlist, hiddenMovies, addToWatchlist, removeFromWatchlist, hideMovie, unhideMovie }}>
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
