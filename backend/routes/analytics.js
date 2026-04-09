/**
 * routes/analytics.js - Analytics Routes
 * WHY: All analytics endpoints are read-only and aggregation-heavy; separated for clarity.
 */

const express = require('express');
const router = express.Router();
const {
  getOverview,
  getTrends,
  getByCategory,
  getByPriority,
  getProductivityHistory,
  getCalendarData,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/overview', getOverview);
router.get('/trends', getTrends);
router.get('/by-category', getByCategory);
router.get('/by-priority', getByPriority);
router.get('/productivity-history', getProductivityHistory);
router.get('/calendar', getCalendarData);

module.exports = router;
