const Library = require('../models/Library');
const { scoreSemanticMatch } = require('../services/movieIntelligence');

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const fetchTMDB = async (path, params = {}) => {
    if (!process.env.TMDB_API_TOKEN) {
        const error = new Error('Movie search is not configured on the server.');
        error.status = 503;
        throw error;
    }

    const url = new URL(`${TMDB_BASE_URL}/${path}`);
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, value);
        }
    });

    const response = await fetch(url, {
        headers: {
            accept: 'application/json',
            Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`
        }
    });

    if (!response.ok) {
        const error = new Error(`Movie data provider returned ${response.status}.`);
        error.status = response.status === 401 ? 503 : 502;
        throw error;
    }

    return response.json();
};

const searchSemantically = async (req, res, next) => {
    try {
        const query = typeof req.query.query === 'string' ? req.query.query.trim() : '';
        if (query.length < 3 || query.length > 200) {
            return res.status(400).json({ message: 'Search text must be between 3 and 200 characters.' });
        }

        const [searchResults, popularFirst, popularSecond, genreResponse] = await Promise.all([
            fetchTMDB('search/movie', { query, include_adult: false, page: 1 }),
            fetchTMDB('movie/popular', { page: 1 }),
            fetchTMDB('movie/popular', { page: 2 }),
            fetchTMDB('genre/movie/list')
        ]);
        const genresById = new Map(genreResponse.genres.map((genre) => [genre.id, genre.name]));
        const movies = new Map();

        [...(searchResults.results || []), ...(popularFirst.results || []), ...(popularSecond.results || [])]
            .forEach((movie) => {
                if (movie.id && !movie.adult) movies.set(movie.id, movie);
            });

        const results = [...movies.values()]
            .map((movie) => {
                const genres = (movie.genre_ids || []).map((id) => genresById.get(id)).filter(Boolean);
                return {
                    ...movie,
                    year: (movie.release_date || '').slice(0, 4),
                    poster: movie.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : '',
                    relevance: scoreSemanticMatch(query, movie, genres)
                };
            })
            .filter((movie) => movie.relevance > 0)
            .sort((a, b) => b.relevance - a.relevance || b.popularity - a.popularity)
            .slice(0, 20);

        return res.json({ query, results });
    } catch (error) {
        return next(error);
    }
};

const getRecommendations = async (req, res, next) => {
    try {
        const library = await Library.find({
            userId: req.user.id,
            category: { $in: ['history', 'favorites', 'watchlist'] }
        }).sort({ updatedAt: -1 }).limit(50).lean();

        const seenIds = new Set(library.map((item) => Number(item.movieId)));
        const weightedSeeds = library.slice(0, 8).map((item) => ({
            ...item,
            weight: item.category === 'favorites' ? 3 : item.category === 'history' ? 2 : 1
        }));

        const [genreResponse, popularResponse, seedDetails] = await Promise.all([
            fetchTMDB('genre/movie/list'),
            fetchTMDB('movie/popular', { page: 1 }),
            Promise.all(weightedSeeds.map((seed) =>
                fetchTMDB(`movie/${seed.movieId}`).catch((error) => {
                    console.warn(`Could not load recommendation seed ${seed.movieId}: ${error.message}`);
                    return null;
                })
            ))
        ]);

        const genresById = new Map(genreResponse.genres.map((genre) => [genre.id, genre.name]));
        const genreWeights = new Map();
        seedDetails.forEach((movie, index) => {
            if (!movie) return;
            const weight = weightedSeeds[index].weight;
            (movie.genres || []).forEach(({ id }) => {
                genreWeights.set(id, (genreWeights.get(id) || 0) + weight);
            });
        });

        const genreTotal = [...genreWeights.values()].reduce((sum, weight) => sum + weight, 0);
        const seedByGenre = new Map();
        seedDetails.forEach((movie, index) => {
            if (!movie) return;
            (movie.genres || []).forEach(({ id }) => {
                if (!seedByGenre.has(id)) {
                    seedByGenre.set(id, { title: movie.title, category: weightedSeeds[index].category });
                }
            });
        });

        const recommendations = (popularResponse.results || [])
            .filter((movie) => !seenIds.has(Number(movie.id)) && !movie.adult)
            .map((movie) => {
                const movieGenres = movie.genre_ids || [];
                const overlapWeight = movieGenres.reduce((sum, id) => sum + (genreWeights.get(id) || 0), 0);
                const genreMatch = genreTotal ? overlapWeight / genreTotal : 0;
                const popularityScore = Math.min(Number(movie.popularity || 0) / 100, 1);
                const ratingScore = Math.min(Number(movie.vote_average || 0) / 10, 1);
                const matchScore = Math.round((genreMatch * 0.7 + ratingScore * 0.2 + popularityScore * 0.1) * 100);
                const bestGenre = movieGenres
                    .sort((a, b) => (genreWeights.get(b) || 0) - (genreWeights.get(a) || 0))[0];
                const genreName = genresById.get(bestGenre);
                const seed = seedByGenre.get(bestGenre);
                let reason = 'A popular, highly rated pick to help us learn your taste.';
                if (genreName && seed?.category === 'history') {
                    reason = `Because you watched ${seed.title} and enjoy ${genreName} movies.`;
                } else if (genreName && seed?.category === 'favorites') {
                    reason = `Because you favorited ${seed.title} and enjoy ${genreName} movies.`;
                } else if (genreName && seed) {
                    reason = `Because ${seed.title} is in your watchlist and you enjoy ${genreName} movies.`;
                } else if (genreName) {
                    reason = `Because ${genreName} movies are among your interests.`;
                }

                return {
                    ...movie,
                    matchScore: Math.max(matchScore, genreTotal ? 0 : Math.round(ratingScore * 80)),
                    reason
                };
            })
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, 20);

        return res.json({ recommendations });
    } catch (error) {
        return next(error);
    }
};

module.exports = { searchSemantically, getRecommendations };
