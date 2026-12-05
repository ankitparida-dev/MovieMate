const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
    searchSemantically,
    getRecommendations
} = require('../controllers/intelligenceController');

const router = express.Router();

router.get('/semantic-search', searchSemantically);
router.get('/recommendations', authMiddleware, getRecommendations);

module.exports = router;
