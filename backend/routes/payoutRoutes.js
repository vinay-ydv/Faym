import express from 'express';
import {
  runAdvancePayout,
  reconcileSales,
  withdrawPayout,
  updatePayoutStatus,
  getPayouts
} from '../controllers/payoutController.js';

const router = express.Router();

router.get('/', getPayouts);
router.post('/advance', runAdvancePayout);
router.post('/reconcile', reconcileSales);
router.post('/withdraw', withdrawPayout);
router.patch('/:id/status', updatePayoutStatus);

export default router;
