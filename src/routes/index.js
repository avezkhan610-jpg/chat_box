import express from 'express';
import { encode } from '../middleware/jwt.js';
const router = express.Router();

router.post('/login/:userId', encode, (req, res) => {
  res.status(200).json({
    success: true,
    authorization: req.authToken,
  });
});

export default router;
