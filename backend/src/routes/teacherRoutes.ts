import express from 'express';
import {
  getMyClasses,
  getClassDetails,
  getResourceMaterials,
  generateFlashcardsWithAI,
  createFlashcardSet,
  getFlashcards,
  generateQuizWithAI,
  createQuiz,
  getQuizzes,
  getQuizSubmissions,
  generateAssignmentWithAI,
  createAssignment,
  getAssignments,
  getAssignmentSubmissions,
  gradeAssignment,
  getClassAnalytics,
} from '../controllers/teacherController';
import { protect, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = express.Router();

router.use(protect);
router.use(authorize(UserRole.TEACHER));

router.get('/classes', getMyClasses);
router.get('/classes/:id', getClassDetails);
router.get('/classes/:id/analytics', getClassAnalytics);

router.get('/resources', getResourceMaterials);

router.post('/flashcards/generate', generateFlashcardsWithAI);
router.post('/flashcards', createFlashcardSet);
router.get('/flashcards', getFlashcards);

router.post('/quizzes/generate', generateQuizWithAI);
router.post('/quizzes', createQuiz);
router.get('/quizzes', getQuizzes);
router.get('/quizzes/:id/submissions', getQuizSubmissions);

router.post('/assignments/generate', generateAssignmentWithAI);
router.post('/assignments', createAssignment);
router.get('/assignments', getAssignments);
router.get('/assignments/:id/submissions', getAssignmentSubmissions);
router.put('/assignments/submissions/:id', gradeAssignment);

export default router;
