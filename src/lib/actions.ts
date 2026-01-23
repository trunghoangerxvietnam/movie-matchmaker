"use server";

import { fetchTrendingMovies, fetchMoviesByGenre } from "./tmdb";
import { Movie } from "./movies";

export async function getTrendingMoviesAction(): Promise<Movie[]> {
    return await fetchTrendingMovies();
}


export async function getMoviesByGenreAction(genreId: string): Promise<Movie[]> {
    return await fetchMoviesByGenre(genreId);
}

export async function getMovieCreditsAction(movieId: number) {
    return await import("./tmdb").then(mod => mod.fetchMovieCredits(movieId));
}

export async function getMovieVideosAction(movieId: number) {
    return await import("./tmdb").then(mod => mod.fetchMovieVideos(movieId));
}
