import express from 'express';
import {
  getMyClasses,
  getClassContent,
  getFlashcards,
  getQuiz,
  submitQuiz,
  getAssignments,
  submitAssignment,
  getAIFeedback,
  getAIUsage,
  getPerformance,
} from '../controllers/studentController';
import { protect, authorize } from '../middleware/auth';
import { UserRole } from '../types';
import { upload, handleMulterError } from '../utils/upload';

const router = express.Router();

router.use(protect);
router.use(authorize(UserRole.STUDENT));

router.get('/classes', getMyClasses);
router.get('/classes/:id/content', getClassContent);

router.get('/flashcards', getFlashcards);

router.get('/quizzes/:id', getQuiz);
router.post('/quizzes/:id/submit', submitQuiz);

router.get('/assignments', getAssignments);
router.post('/assignments/:id/submit', upload.single('file'), handleMulterError, submitAssignment);

router.post('/ai-feedback', getAIFeedback);
router.get('/ai-usage', getAIUsage);

router.get('/performance', getPerformance);

export default router;
