const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
    getUserNotes,
    getMovieNote,
    saveMovieNote,
    deleteMovieNote
} = require('../controllers/noteController');

const router = express.Router();

router.use(authMiddleware);
router.get('/user', getUserNotes);
router.get('/movie/:mediaId', getMovieNote);
router.post('/', saveMovieNote);
router.delete('/:mediaType/:mediaId', deleteMovieNote);

module.exports = router;
