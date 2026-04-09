/**
 * routes/ai.js - AI Planner Routes
 * WHY: Groups all AI plan endpoints; separate rate limiter applied in server.js.
 */

const express = require('express');
const router = express.Router();
const {
  generatePlan,
  getPlans,
  getLatestPlan,
  getPlan,
  togglePlanItem,
  submitFeedback,
  deletePlan,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/generate-plan', generatePlan);
router.get('/plans', getPlans);
router.get('/plans/latest', getLatestPlan);
router.route('/plans/:id').get(getPlan).delete(deletePlan);
router.patch('/plans/:id/item/:itemId', togglePlanItem);
router.post('/plans/:id/feedback', submitFeedback);

module.exports = router;
