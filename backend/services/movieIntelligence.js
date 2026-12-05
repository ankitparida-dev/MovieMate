const STOP_WORDS = new Set([
    'a', 'an', 'and', 'are', 'about', 'based', 'by', 'for', 'from', 'in',
    'into', 'is', 'like', 'movie', 'movies', 'of', 'on', 'or', 'that', 'the',
    'to', 'with'
]);

const CONCEPTS = {
    space: ['space', 'cosmos', 'galaxy', 'astronaut', 'planet', 'interstellar', 'universe'],
    alien: ['alien', 'extraterrestrial', 'ufo', 'invasion', 'first contact'],
    'time travel': ['time travel', 'time loop', 'timeline', 'past', 'future', 'time machine'],
    emotional: ['emotional', 'heartfelt', 'moving', 'tearjerker', 'relationships', 'family', 'love'],
    'mind bending': ['mind-bending', 'mind bending', 'twist', 'psychological', 'dream', 'reality'],
    heist: ['heist', 'robbery', 'caper', 'con artist', 'bank job'],
    scary: ['scary', 'horror', 'terrifying', 'supernatural', 'ghost', 'monster'],
    funny: ['funny', 'comedy', 'humorous', 'satire', 'hilarious'],
    inspiring: ['inspiring', 'inspirational', 'underdog', 'triumph', 'overcome'],
    'based true': ['true story', 'based on a true story', 'biography', 'historical']
};

const tokenize = (value) => value.toLowerCase().match(/[a-z0-9]+/g) || [];

const getQueryConcepts = (query) => {
    const normalized = query.toLowerCase();
    const concepts = [];

    Object.entries(CONCEPTS).forEach(([concept, terms]) => {
        if ([concept, ...terms].some((term) => normalized.includes(term))) {
            concepts.push([...new Set([concept, ...terms].flatMap(tokenize))]);
        }
    });

    tokenize(query)
        .filter((token) => !STOP_WORDS.has(token))
        .forEach((token) => {
            if (!concepts.some((terms) => terms.includes(token))) {
                concepts.push([token]);
            }
        });

    return concepts;
};

const scoreSemanticMatch = (query, movie, genreNames = []) => {
    const concepts = getQueryConcepts(query);
    if (!concepts.length) return 0;

    const title = new Set(tokenize(movie.title || movie.name || ''));
    const overview = new Set(tokenize(movie.overview || ''));
    const genres = new Set(tokenize(genreNames.join(' ')));
    const queryVector = concepts.map(() => 1);
    const movieVector = concepts.map((terms) =>
        (terms.some((term) => title.has(term)) ? 2 : 0) +
        (terms.some((term) => overview.has(term)) ? 1 : 0) +
        (terms.some((term) => genres.has(term)) ? 2 : 0)
    );
    const dotProduct = queryVector.reduce((sum, value, index) => sum + value * movieVector[index], 0);
    const queryMagnitude = Math.sqrt(queryVector.reduce((sum, value) => sum + value ** 2, 0));
    const movieMagnitude = Math.sqrt(movieVector.reduce((sum, value) => sum + value ** 2, 0));

    if (!movieMagnitude) return 0;
    return Math.round((dotProduct / (queryMagnitude * movieMagnitude)) * 100);
};

module.exports = { scoreSemanticMatch };
