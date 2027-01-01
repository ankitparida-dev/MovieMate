const Note = require('../models/Note');
const { redisCache } = require('../services/redisCache');

const getUserNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({ userId: req.user.id })
            .sort({ updatedAt: -1 })
            .lean();
        return res.json(notes);
    } catch (error) {
        return next(error);
    }
};

const getMovieNote = async (req, res, next) => {
    try {
        const mediaId = Number(req.params.mediaId);
        const mediaType = req.query.mediaType || 'movie';
        if (!Number.isInteger(mediaId) || mediaId <= 0 || !['movie', 'tv'].includes(mediaType)) {
            return res.status(400).json({ message: 'A valid movie or TV ID is required.' });
        }

        const note = await Note.findOne({ userId: req.user.id, mediaId, mediaType }).lean();
        return res.json(note);
    } catch (error) {
        return next(error);
    }
};

const saveMovieNote = async (req, res, next) => {
    try {
        const {
            mediaId,
            mediaType,
            title,
            poster_path,
            rating,
            note,
            isFavorite
        } = req.body;
        const numericMediaId = Number(mediaId);

        if (!Number.isInteger(numericMediaId) || numericMediaId <= 0 ||
            !['movie', 'tv'].includes(mediaType) ||
            typeof title !== 'string' || !title.trim() || title.trim().length > 200 ||
            (rating !== undefined && rating !== null &&
                (!Number.isFinite(Number(rating)) || Number(rating) < 0 || Number(rating) > 10)) ||
            (note !== undefined && (typeof note !== 'string' || note.length > 500)) ||
            (poster_path !== undefined && (typeof poster_path !== 'string' || poster_path.length > 500)) ||
            (isFavorite !== undefined && typeof isFavorite !== 'boolean')) {
            return res.status(400).json({ message: 'Note details are invalid.' });
        }

        const savedNote = await Note.findOneAndUpdate(
            { userId: req.user.id, mediaId: numericMediaId, mediaType },
            {
                $set: {
                    title: title.trim(),
                    poster_path: poster_path || '',
                    rating: rating === undefined || rating === null ? 0 : Number(rating),
                    note: note || '',
                    isFavorite: isFavorite === undefined ? false : isFavorite
                }
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        await redisCache.del(`intel:recs:${req.user.id}`);
        return res.status(200).json({ note: savedNote });
    } catch (error) {
        return next(error);
    }
};

const deleteMovieNote = async (req, res, next) => {
    try {
        const mediaId = Number(req.params.mediaId);
        const { mediaType } = req.params;
        if (!Number.isInteger(mediaId) || mediaId <= 0 || !['movie', 'tv'].includes(mediaType)) {
            return res.status(400).json({ message: 'A valid movie or TV ID is required.' });
        }

        const deleted = await Note.findOneAndDelete({
            userId: req.user.id,
            mediaId,
            mediaType
        });
        if (!deleted) return res.status(404).json({ message: 'Note not found.' });

        await redisCache.del(`intel:recs:${req.user.id}`);
        return res.json({ message: 'Note deleted.' });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getUserNotes, getMovieNote, saveMovieNote, deleteMovieNote };
