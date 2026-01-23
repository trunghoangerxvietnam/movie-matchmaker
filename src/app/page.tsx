"use client";

import { SwipeDeck } from "@/components/SwipeDeck";
import { MOCK_MOVIES } from "@/lib/movies";
import { TMDB_GENRES } from "@/lib/tmdb";
import { searchMoviesAction, discoverMoviesAction } from "@/lib/actions";
import { useEffect, useState, useRef } from "react";
import { Movie } from "@/lib/movies";
import { Loader2, Search, X, Star, Calendar } from "lucide-react";
import { useWatchlist } from "@/components/WatchlistContext";
import Image from "next/image";

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [isGenreExpanded, setIsGenreExpanded] = useState(false);

  // Filters
  const [sortBy, setSortBy] = useState<string>("popularity.desc"); // popularity.desc | vote_average.desc
  const [year, setYear] = useState<number | null>(null);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Watchlist & Search State
  const { watchlist, hiddenMovies } = useWatchlist();
  const watchlistRef = useRef(watchlist);
  const hiddenRef = useRef(hiddenMovies);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Keep refs synced
  useEffect(() => {
    watchlistRef.current = watchlist;
    hiddenRef.current = hiddenMovies;
  }, [watchlist, hiddenMovies]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Calculate favorite genre from watchlist
  const getFavoriteGenreId = () => {
    if (watchlistRef.current.length === 0) return null;

    const genreCounts: Record<string, number> = {};
    watchlistRef.current.forEach(movie => {
      movie.genre.forEach(gName => {
        genreCounts[gName] = (genreCounts[gName] || 0) + 1;
      });
    });

    let maxCount = 0;
    let favGenreName = "";
    Object.entries(genreCounts).forEach(([name, count]) => {
      if (count > maxCount) {
        maxCount = count;
        favGenreName = name;
      }
    });

    const genreObj = TMDB_GENRES.find(g => g.name === favGenreName);
    return genreObj ? genreObj.id : null;
  };

  // Helper to shuffle array (Fisher-Yates)
  const shuffleArray = (array: Movie[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Load movies (Initial, Filter change, or Search)
  useEffect(() => {
    async function loadMovies() {
      setLoading(true);
      setHasMore(true);

      let pageNum = 1;
      let genreToFetch = selectedGenre?.toString();
      let shouldShuffle = true; // ALWAYS shuffle for discovery

      if (!debouncedQuery) {
        // DISCOVERY MODE (Default, Genre, or Year)

        if (!selectedGenre && !year && sortBy === 'popularity.desc') {
          // Broad discovery: Page 1-20
          pageNum = Math.floor(Math.random() * 20) + 1;
        } else {
          // Specific filter: Page 1-5
          pageNum = Math.floor(Math.random() * 5) + 1;
        }

        if (!selectedGenre) {
          const favGenreId = getFavoriteGenreId();
          if (favGenreId && Math.random() < 0.7) {
            genreToFetch = favGenreId.toString();
          }
        }
      } else {
        // SEARCH MODE
        shouldShuffle = false;
        pageNum = 1;
      }

      setPage(pageNum);

      let data: Movie[] = [];
      try {
        if (debouncedQuery) {
          data = await searchMoviesAction(debouncedQuery, 1);
        } else {
          data = await discoverMoviesAction(
            pageNum,
            sortBy,
            year || undefined,
            genreToFetch
          );
        }
      } catch (error) {
        console.error("Failed to fetch movies:", error);
      }

      if (!data || data.length === 0) {
        if (debouncedQuery) {
          setMovies([]);
        } else {
          console.log("Using mock data as fallback");
          setMovies(MOCK_MOVIES);
          setHasMore(false);
        }
      } else {
        const watchlistIds = new Set(watchlistRef.current.map(m => m.id));
        const hiddenIds = new Set(hiddenRef.current.map(m => m.id));

        // Filter out BOTH watchlist AND hidden movies
        let filteredData = data.filter(m => !watchlistIds.has(m.id) && !hiddenIds.has(m.id));

        if (shouldShuffle) {
          filteredData = shuffleArray(filteredData);
        }

        setMovies(filteredData);
      }
      setLoading(false);
    }
    loadMovies();
  }, [selectedGenre, debouncedQuery, sortBy, year]);

  const handleLoadMore = async () => {
    if (!hasMore || loading) return;

    const nextPage = page + 1;
    let newData: Movie[] = [];
    const isDiscovery = !debouncedQuery;

    let genreToFetch = selectedGenre?.toString();
    if (isDiscovery && !selectedGenre) {
      const favGenreId = getFavoriteGenreId();
      if (favGenreId && Math.random() < 0.7) {
        genreToFetch = favGenreId.toString();
      }
    }

    try {
      if (debouncedQuery) {
        newData = await searchMoviesAction(debouncedQuery, nextPage);
      } else {
        newData = await discoverMoviesAction(
          nextPage,
          sortBy,
          year || undefined,
          genreToFetch
        );
      }

      if (newData && newData.length > 0) {
        setMovies((prev) => {
          const existingIds = new Set(prev.map(m => m.id));
          const watchlistIds = new Set(watchlistRef.current.map(m => m.id));
          const hiddenIds = new Set(hiddenRef.current.map(m => m.id));

          let uniqueNewMovies = newData.filter(m =>
            !existingIds.has(m.id) && !watchlistIds.has(m.id) && !hiddenIds.has(m.id)
          );

          if (isDiscovery) {
            uniqueNewMovies = shuffleArray(uniqueNewMovies);
          }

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

  const clearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1979 }, (_, i) => currentYear - i);

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-4 bg-gray-950 text-white overflow-hidden">
      <header className="w-full py-4 text-center z-10 flex flex-col items-center gap-4">
        <div className="flex items-center gap-3 transform hover:scale-105 transition-transform cursor-default">
          <div className="relative w-12 h-12 md:w-16 md:h-16 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]">
            <Image
              src="/logo.png"
              alt="Logo"
              fill
              className="object-contain"
            />
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
            Góc Phim Hay
          </h1>
        </div>

        {/* Search Bar */}
        <div className="w-full max-w-md px-4 relative z-30">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-pink-600 rounded-full blur opacity-25 group-hover:opacity-40 transition-opacity"></div>
            <div className="relative flex items-center bg-gray-900/80 backdrop-blur-md rounded-full border border-gray-700/50 shadow-xl overflow-hidden focus-within:ring-2 focus-within:ring-red-500/50 transition-all">
              <div className="pl-4 text-gray-400">
                <Search size={18} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên phim..."
                className="w-full bg-transparent border-none px-3 py-3 text-white placeholder-gray-500 focus:outline-none text-sm font-medium"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="pr-4 text-gray-500 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Advanced Filters (Hide when searching) */}
        {!searchQuery && (
          <div className="w-full max-w-4xl px-4 z-20 animate-in fade-in slide-in-from-top-2 duration-300">

            {/* Main Filters: Top Rated & Year */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
              {/* Top Rated Toggle */}
              <button
                onClick={() => setSortBy(prev => prev === 'popularity.desc' ? 'vote_average.desc' : 'popularity.desc')}
                className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${sortBy === 'vote_average.desc'
                  ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20 scale-105'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                  }`}
              >
                <Star size={14} fill={sortBy === 'vote_average.desc' ? "black" : "none"} />
                {sortBy === 'vote_average.desc' ? 'Đánh giá cao' : 'Đánh giá cao?'}
              </button>

              {/* Year Filter */}
              <div className="relative">
                <div className="flex items-center bg-gray-800 border border-gray-700 rounded-full px-3 py-2 text-xs text-gray-300 gap-2 hover:bg-gray-700 transition-colors">
                  <Calendar size={14} />
                  <select
                    value={year || ""}
                    onChange={(e) => setYear(e.target.value ? parseInt(e.target.value) : null)}
                    className="bg-transparent outline-none appearance-none cursor-pointer pr-4 hover:text-white"
                  >
                    <option value="">Tất cả</option>
                    {years.map(y => (
                      <option key={y} value={y} className="bg-gray-800 text-white">{y}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Genre Filter */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              <button
                onClick={() => setSelectedGenre(null)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${selectedGenre === null
                  ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/30 scale-105'
                  : 'bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700/50'
                  }`}
              >
                🔥 Thịnh hành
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
        )}
      </header>

      <div className="flex-grow flex flex-col justify-center w-full max-w-4xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-96">
            <Loader2 className="w-10 h-10 animate-spin text-red-500 mb-4" />
            <p className="text-gray-500">Đang tải phim...</p>
          </div>
        ) : movies.length > 0 ? (
          <SwipeDeck movies={movies} onLoadMore={handleLoadMore} />
        ) : (
          <div className="text-center text-gray-400 p-8">
            <p className="text-xl mb-2">😕 Không tìm thấy phim nào.</p>
            <button onClick={clearSearch} className="text-red-400 hover:underline">Thử tìm từ khóa khác xem sao?</button>
          </div>
        )}
      </div>

      <footer className="w-full py-4 text-center text-gray-500 text-xs">
        <p>© 2026 Góc Phim Hay. All rights reserved.</p>
      </footer>
    </main >
  );
}
