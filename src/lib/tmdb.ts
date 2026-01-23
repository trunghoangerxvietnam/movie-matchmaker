import { Movie } from "./movies";

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

export const TMDB_GENRES = [
    { id: 28, name: "Hành động" },
    { id: 12, name: "Phiêu lưu" },
    { id: 16, name: "Hoạt hình" },
    { id: 35, name: "Hài" },
    { id: 80, name: "Tội phạm" },
    { id: 99, name: "Tài liệu" },
    { id: 18, name: "Chính kịch" },
    { id: 10751, name: "Gia đình" },
    { id: 14, name: "Giả tưởng" },
    { id: 36, name: "Lịch sử" },
    { id: 27, name: "Kinh dị" },
    { id: 10402, name: "Nhạc" },
    { id: 9648, name: "Bí ẩn" },
    { id: 10749, name: "Lãng mạn" },
    { id: 878, name: "Khoa học viễn tưởng" },
    { id: 10770, name: "Chương trình truyền hình" },
    { id: 53, name: "Gây cấn" },
    { id: 10752, name: "Chiến tranh" },
    { id: 37, name: "Miền Tây" },
];

function mapGenres(genreIds: number[]): string[] {
    return genreIds.map(id => TMDB_GENRES.find(g => g.id === id)?.name).filter(Boolean) as string[];
}

export async function fetchTrendingMovies(page = 1): Promise<Movie[]> {
    if (!TMDB_API_KEY) {
        console.warn("TMDB_API_KEY is missing. Returning mock data.");
        return [];
    }

    try {
        const res = await fetch(
            `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=vi-VN&page=${page}`
        );
        const data = await res.json();

        if (!data.results) return [];

        return data.results.map((item: any) => ({
            id: item.id,
            title: item.title,
            year: item.release_date ? new Date(item.release_date).getFullYear() : 0,
            genre: mapGenres(item.genre_ids || []),
            image: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : "",
            rating: item.vote_average ? parseFloat(item.vote_average.toFixed(1)) : 0,
            summary: item.overview,
        }));
    } catch (error) {
        console.error("Error fetching TMDB movies:", error);
        return [];
    }
}

export async function fetchMoviesByGenre(genreId: string, page = 1): Promise<Movie[]> {
    if (!TMDB_API_KEY) return [];

    try {
        const res = await fetch(
            `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&language=vi-VN&with_genres=${genreId}&page=${page}`
        );
        const data = await res.json();

        if (!data.results) return [];

        return data.results.map((item: any) => ({
            id: item.id,
            title: item.title,
            year: item.release_date ? new Date(item.release_date).getFullYear() : 0,
            genre: mapGenres(item.genre_ids || []),
            image: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : "",
            rating: item.vote_average ? parseFloat(item.vote_average.toFixed(1)) : 0,
            summary: item.overview || "Chưa có tóm tắt tiếng Việt.",
        }));

    } catch (error) {
        console.error("Error fetching TMDB genre:", error);
        return [];
    }
}

export async function searchMovies(query: string, page = 1): Promise<Movie[]> {
    if (!TMDB_API_KEY) return [];

    try {
        const res = await fetch(
            `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&language=vi-VN&query=${encodeURIComponent(query)}&page=${page}`
        );
        const data = await res.json();

        if (!data.results) return [];

        return data.results.map((item: any) => ({
            id: item.id,
            title: item.title,
            year: item.release_date ? new Date(item.release_date).getFullYear() : 0,
            genre: mapGenres(item.genre_ids || []),
            image: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : "",
            rating: item.vote_average ? parseFloat(item.vote_average.toFixed(1)) : 0,
            summary: item.overview || "Chưa có tóm tắt tiếng Việt.",
        }));
    } catch (error) {
        console.error("Error searching TMDB movies:", error);
        return [];
    }
}


export async function discoverMovies(
    page = 1,
    sortBy = "popularity.desc",
    year?: number,
    genreId?: string
): Promise<Movie[]> {
    if (!TMDB_API_KEY) return [];

    try {
        const params = new URLSearchParams({
            api_key: TMDB_API_KEY,
            language: "vi-VN",
            page: page.toString(),
            sort_by: sortBy,
            include_adult: "false",
            include_video: "false"
        });

        if (year) params.append("primary_release_year", year.toString());
        if (genreId) params.append("with_genres", genreId);

        // Add vote count constraint for Top Rated to avoid bad data
        if (sortBy === "vote_average.desc") {
            params.append("vote_count.gte", "300");
        }

        const res = await fetch(`${TMDB_BASE_URL}/discover/movie?${params.toString()}`);
        const data = await res.json();

        if (!data.results) return [];

        return data.results.map((item: any) => ({
            id: item.id,
            title: item.title,
            year: item.release_date ? new Date(item.release_date).getFullYear() : 0,
            genre: mapGenres(item.genre_ids || []),
            image: item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : "",
            rating: item.vote_average ? parseFloat(item.vote_average.toFixed(1)) : 0,
            summary: item.overview || "Chưa có tóm tắt tiếng Việt.",
        }));
    } catch (error) {
        console.error("Error discovering TMDB movies:", error);
        return [];
    }
}

export async function fetchMovieCredits(movieId: number): Promise<{ director: string, cast: { name: string, image: string, character: string }[] } | null> {
    if (!TMDB_API_KEY) return null;

    try {
        const res = await fetch(
            `${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}&language=vi-VN`
        );
        const data = await res.json();

        if (!data.cast || !data.crew) return null;

        const director = data.crew.find((p: any) => p.job === "Director")?.name || "Unknown";
        // Get top 6 actors
        const cast = data.cast.slice(0, 6).map((a: any) => ({
            name: a.name,
            image: a.profile_path ? `${IMAGE_BASE_URL}${a.profile_path}` : "",
            character: a.character
        }));

        return { director, cast };

    } catch (error) {
        console.error("Error fetching TMDB credits:", error);
        return null;
    }
}

export async function fetchMovieVideos(movieId: number): Promise<string | null> {
    if (!TMDB_API_KEY) return null;

    try {
        // 1. Try Vietnamese
        let res = await fetch(
            `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}&language=vi-VN`
        );
        let data = await res.json();

        // Find Trailer
        let trailer = data.results?.find((v: any) => v.site === "YouTube" && v.type === "Trailer");

        // 2. Fallback to English if no VN trailer
        if (!trailer) {
            res = await fetch(
                `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}&language=en-US`
            );
            data = await res.json();
            trailer = data.results?.find((v: any) => v.site === "YouTube" && v.type === "Trailer");
        }

        return trailer ? trailer.key : null;

    } catch (error) {
        console.error("Error fetching TMDB detailed videos:", error);
        return null;
    }
}
