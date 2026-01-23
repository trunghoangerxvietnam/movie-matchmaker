"use client";

import { SwipeDeck } from "@/components/SwipeDeck";
import { MOCK_MOVIES } from "@/lib/movies";
import { TMDB_GENRES } from "@/lib/tmdb";
import { getTrendingMoviesAction, getMoviesByGenreAction } from "@/lib/actions";
import { useEffect, useState } from "react";
import { Movie } from "@/lib/movies";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [isGenreExpanded, setIsGenreExpanded] = useState(false);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Load initial movies when genre changes
  useEffect(() => {
    async function loadMovies() {
      setLoading(true);
      setPage(1); // Reset page
      setHasMore(true);

      let data: Movie[] = [];
      try {
        if (selectedGenre) {
          data = await getMoviesByGenreAction(selectedGenre.toString(), 1);
        } else {
          data = await getTrendingMoviesAction(1);
        }
      } catch (error) {
        console.error("Failed to fetch movies:", error);
      }

      // Fallback to mock if API key missing (returns empty array)
      if (!data || data.length === 0) {
        console.log("Using mock data as fallback");
        setMovies(MOCK_MOVIES);
        setHasMore(false); // No more mock data
      } else {
        setMovies(data);
      }
      setLoading(false);
    }
    loadMovies();
  }, [selectedGenre]);

  const handleLoadMore = async () => {
    if (!hasMore || loading) return;

    const nextPage = page + 1;
    let newData: Movie[] = [];

    try {
      if (selectedGenre) {
        newData = await getMoviesByGenreAction(selectedGenre.toString(), nextPage);
      } else {
        newData = await getTrendingMoviesAction(nextPage);
      }

      if (newData && newData.length > 0) {
        setMovies((prev) => {
          // Filter duplicates just in case
          const existingIds = new Set(prev.map(m => m.id));
          const uniqueNewMovies = newData.filter(m => !existingIds.has(m.id));
          return [...prev, ...uniqueNewMovies];
        });
        setPage(nextPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more movies:", error);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-4 bg-gray-950 text-white overflow-hidden">
      <header className="w-full py-4 text-center z-10 flex flex-col items-center gap-4">
        <h1 className="text-3xl font-extrabold tracking-tighter bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent transform hover:scale-105 transition-transform cursor-default">
          Movie Matchmaker
        </h1>

        {/* Genre Filter */}
        {/* Genre Filter */}
        <div className="w-full max-w-4xl px-4 z-20">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            <button
              onClick={() => setSelectedGenre(null)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${selectedGenre === null
                ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/30 scale-105'
                : 'bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700/50'
                }`}
            >
              🔥 Trending
            </button>

            {/* Featured Genres */}
            {[28, 10749, 35, 27].map(id => {
              const g = TMDB_GENRES.find(gen => gen.id === id);
              if (!g) return null;
              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGenre(g.id)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${selectedGenre === g.id
                    ? 'bg-white text-gray-900 shadow-lg scale-105'
                    : 'bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700/50'
                    }`}
                >
                  {g.name}
                </button>
              );
            })}

            {/* Expand Toggle */}
            <button
              onClick={() => setIsGenreExpanded(!isGenreExpanded)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-1 ${isGenreExpanded ? 'bg-gray-700 text-white' : 'bg-gray-900/50 text-gray-400 hover:bg-gray-800 hover:text-white border border-gray-700/50 border-dashed'
                }`}
            >
              {isGenreExpanded ? 'Thu gọn' : 'Xem thêm'}
              <svg
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className={`transition-transform duration-300 ${isGenreExpanded ? 'rotate-180' : ''}`}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>

          {/* Expandable Grid */}
          <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 transition-all duration-500 ease-in-out overflow-hidden ${isGenreExpanded ? 'max-h-96 opacity-100 mb-6' : 'max-h-0 opacity-0'}`}>
            {TMDB_GENRES.filter(g => ![28, 10749, 35, 27].includes(g.id)).map(genre => (
              <button
                key={genre.id}
                onClick={() => {
                  setSelectedGenre(genre.id);
                }}
                className={`px-4 py-2 rounded-lg text-sm text-left transition-colors ${selectedGenre === genre.id
                  ? 'bg-white/10 text-white border-l-2 border-red-500'
                  : 'bg-gray-900/40 text-gray-500 hover:bg-gray-800 hover:text-gray-300'
                  }`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex-grow flex flex-col justify-center w-full max-w-4xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-96">
            <Loader2 className="w-10 h-10 animate-spin text-red-500 mb-4" />
            <p className="text-gray-500">Đang tải phim...</p>
          </div>
        ) : (
          <SwipeDeck movies={movies} onLoadMore={handleLoadMore} />
        )}
      </div>

      <footer className="w-full py-4 text-center text-gray-500 text-xs">
        <p>© 2026 Movie Matchmaker. All rights reserved.</p>
      </footer>
    </main>
  );
}
