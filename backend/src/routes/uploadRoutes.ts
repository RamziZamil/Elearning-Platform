import express from 'express';
import path from 'path';
import { protect } from '../middleware/auth';

const router = express.Router();

// Serve uploaded files (protected)
router.get('/uploads/:filename', protect, (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '../../uploads', filename);
  res.sendFile(path.resolve(filePath));
});

export default router;
