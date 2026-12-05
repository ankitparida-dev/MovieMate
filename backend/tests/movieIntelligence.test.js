const { scoreSemanticMatch } = require('../services/movieIntelligence');

describe('movie semantic matching', () => {
    test('matches a natural-language theme to related movie descriptions', () => {
        const match = scoreSemanticMatch('a heartfelt story about space', {
            title: 'The Martian',
            overview: 'An astronaut fights to survive alone on Mars and return to his family.'
        });
        const unrelated = scoreSemanticMatch('a heartfelt story about space', {
            title: 'The Wedding Planner',
            overview: 'A planner falls in love while arranging a wedding.'
        });

        expect(match).toBeGreaterThan(unrelated);
        expect(match).toBeGreaterThan(0);
    });

    test('returns zero for a query with no meaningful terms', () => {
        expect(scoreSemanticMatch('movies about the', { title: 'Any movie' })).toBe(0);
    });
});
