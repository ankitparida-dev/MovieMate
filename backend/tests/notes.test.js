jest.mock('../models/Note', () => ({
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findOneAndDelete: jest.fn()
}));

jest.mock('../services/redisCache', () => ({
    redisCache: { del: jest.fn().mockResolvedValue(1) }
}));

const Note = require('../models/Note');
const { redisCache } = require('../services/redisCache');
const {
    getUserNotes,
    getMovieNote,
    saveMovieNote,
    deleteMovieNote
} = require('../controllers/noteController');

const makeResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

describe('movie notes API', () => {
    beforeEach(() => jest.clearAllMocks());

    test('returns only notes owned by the authenticated user', async () => {
        const note = { mediaId: 42, mediaType: 'movie', title: 'Example' };
        const query = { sort: jest.fn().mockReturnThis(), lean: jest.fn().mockResolvedValue([note]) };
        Note.find.mockReturnValue(query);
        const response = makeResponse();

        await getUserNotes({ user: { id: 'user-1' } }, response, jest.fn());

        expect(Note.find).toHaveBeenCalledWith({ userId: 'user-1' });
        expect(response.body).toEqual([note]);
    });

    test('upserts a user-scoped note and invalidates that user recommendation cache', async () => {
        const saved = { mediaId: 42, mediaType: 'movie', title: 'Example', rating: 8 };
        Note.findOneAndUpdate.mockResolvedValue(saved);
        const response = makeResponse();

        await saveMovieNote({
            user: { id: 'user-1' },
            body: {
                mediaId: '42',
                mediaType: 'movie',
                title: ' Example ',
                rating: '8',
                note: 'Great'
            }
        }, response, jest.fn());

        expect(Note.findOneAndUpdate).toHaveBeenCalledWith(
            { userId: 'user-1', mediaId: 42, mediaType: 'movie' },
            { $set: expect.objectContaining({ title: 'Example', rating: 8, note: 'Great', isFavorite: false }) },
            expect.objectContaining({ upsert: true, runValidators: true })
        );
        expect(redisCache.del).toHaveBeenCalledWith('intel:recs:user-1');
        expect(response.body.note).toBe(saved);
    });

    test('rejects invalid ratings without writing to the database', async () => {
        const response = makeResponse();

        await saveMovieNote({
            user: { id: 'user-1' },
            body: { mediaId: 42, mediaType: 'movie', title: 'Example', rating: 11 }
        }, response, jest.fn());

        expect(response.statusCode).toBe(400);
        expect(Note.findOneAndUpdate).not.toHaveBeenCalled();
    });

    test('deletes only the authenticated user note for the selected media', async () => {
        Note.findOneAndDelete.mockResolvedValue({ mediaId: 42 });
        const response = makeResponse();

        await deleteMovieNote({
            user: { id: 'user-1' },
            params: { mediaType: 'tv', mediaId: '42' }
        }, response, jest.fn());

        expect(Note.findOneAndDelete).toHaveBeenCalledWith({
            userId: 'user-1',
            mediaId: 42,
            mediaType: 'tv'
        });
        expect(response.statusCode).toBe(200);
    });

    test('rejects invalid media IDs when fetching an individual note', async () => {
        const response = makeResponse();

        await getMovieNote({
            user: { id: 'user-1' },
            params: { mediaId: 'not-a-number' },
            query: {}
        }, response, jest.fn());

        expect(response.statusCode).toBe(400);
        expect(Note.findOne).not.toHaveBeenCalled();
    });
});
