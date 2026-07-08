const express = require('express');
const { analyze } = require('../controllers/advisor.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();
router.use(protect);

router.post('/analyze', analyze);

module.exports = router;
