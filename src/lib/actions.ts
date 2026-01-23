"use server";

import { fetchTrendingMovies, fetchMoviesByGenre } from "./tmdb";
import { Movie } from "./movies";

export async function getTrendingMoviesAction(page = 1): Promise<Movie[]> {
    return await fetchTrendingMovies(page);
}


export async function getMoviesByGenreAction(genreId: string, page = 1): Promise<Movie[]> {
    return await fetchMoviesByGenre(genreId, page);
}

export async function searchMoviesAction(query: string, page = 1): Promise<Movie[]> {
    return await import("./tmdb").then(mod => mod.searchMovies(query, page));
}

export async function discoverMoviesAction(
    page = 1,
    sortBy = "popularity.desc",
    year?: number,
    genreId?: string
): Promise<Movie[]> {
    return await import("./tmdb").then(mod => mod.discoverMovies(page, sortBy, year, genreId));
}

export async function getMovieCreditsAction(movieId: number) {
    return await import("./tmdb").then(mod => mod.fetchMovieCredits(movieId));
}

export async function getMovieVideosAction(movieId: number) {
    return await import("./tmdb").then(mod => mod.fetchMovieVideos(movieId));
}
