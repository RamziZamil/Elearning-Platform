import { Response } from 'express';
import Class from '../models/Class';
import Quiz from '../models/Quiz';
import Assignment from '../models/Assignment';
import FlashcardSet from '../models/FlashcardSet';
import QuizSubmission from '../models/QuizSubmission';
import AssignmentSubmission from '../models/AssignmentSubmission';
import PromptTemplate from '../models/PromptTemplate';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { ContentType } from '../types';
import { generateFeedback } from '../services/openaiService';
import { sendDeadlineReminder } from '../services/emailService';

// @desc    Get student's classes
// @route   GET /api/student/classes
// @access  Private/Student
export const getMyClasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!._id).populate('classes');
    const classIds = (user?.classes as any[])?.map((c: any) => c._id) || [];
    
    const classes = await Class.find({ _id: { $in: classIds } })
      .populate('teacher', 'name email')
      .populate('students', 'name email');
    
    res.status(200).json({ success: true, data: classes });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get class content
// @route   GET /api/student/classes/:id/content
// @access  Private/Student
export const getClassContent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const classId = req.params.id;
    const user = await User.findById(req.user!._id);
    
    // Verify student is enrolled
    if (!user?.classes?.some((c: any) => c.toString() === classId)) {
      res.status(403).json({ message: 'Not enrolled in this class' });
      return;
    }

    const flashcards = await FlashcardSet.find({ class: classId, published: true });
    const quizzes = await Quiz.find({ class: classId, published: true });
    const assignments = await Assignment.find({ class: classId, published: true });

    res.status(200).json({
      success: true,
      data: {
        flashcards,
        quizzes,
        assignments,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get flashcards for class
// @route   GET /api/student/flashcards
// @access  Private/Student
export const getFlashcards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId } = req.query;
    const user = await User.findById(req.user!._id);
    
    let query: any = { published: true };
    if (classId) {
      // Verify enrollment
      if (!user?.classes?.some((c: any) => c.toString() === classId)) {
        res.status(403).json({ message: 'Not enrolled in this class' });
        return;
      }
      query.class = classId;
    } else {
      // Get all classes student is enrolled in
      const classIds = user?.classes || [];
      query.class = { $in: classIds };
    }

    const flashcards = await FlashcardSet.find(query)
      .populate('class', 'name subject');
    res.status(200).json({ success: true, data: flashcards });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get quiz
// @route   GET /api/student/quizzes/:id
// @access  Private/Student
export const getQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('class', 'name subject');
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: 'Quiz not found' });
      return;
    }

    const user = await User.findById(req.user!._id);
    const classData = quiz.class as any;
    
    // Verify enrollment
    if (!user?.classes?.some((c: any) => c.toString() === classData._id.toString())) {
      res.status(403).json({ message: 'Not enrolled in this class' });
      return;
    }

    // Check if already submitted
    const submission = await QuizSubmission.findOne({
      student: req.user!._id,
      quiz: req.params.id,
    });

    // Don't show answers if not submitted
    const quizData: any = quiz.toObject();
    if (!submission) {
      quizData.questions = quizData.questions.map((q: any) => ({
        question: q.question,
        options: q.options,
        type: q.type,
      }));
    }

    res.status(200).json({
      success: true,
      data: {
        quiz: quizData,
        submission,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit quiz
// @route   POST /api/student/quizzes/:id/submit
// @access  Private/Student
export const submitQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: 'Quiz not found' });
      return;
    }

    // Check if already submitted
    const existingSubmission = await QuizSubmission.findOne({
      student: req.user!._id,
      quiz: req.params.id,
    });

    if (existingSubmission) {
      res.status(400).json({ message: 'Quiz already submitted' });
      return;
    }

    // Check due date
    if (new Date() > quiz.dueDate) {
      res.status(400).json({ message: 'Quiz deadline has passed' });
      return;
    }

    // Calculate score
    let score = 0;
    for (const answer of answers) {
      const question = quiz.questions[answer.questionIndex];
      if (question && answer.answer === question.correctAnswer) {
        score++;
      }
    }
    const percentage = (score / quiz.questions.length) * 100;

    const submission = await QuizSubmission.create({
      student: req.user!._id,
      quiz: req.params.id,
      answers,
      score: percentage,
    });

    res.status(201).json({ success: true, data: submission });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get assignments
// @route   GET /api/student/assignments
// @access  Private/Student
export const getAssignments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId } = req.query;
    const user = await User.findById(req.user!._id);
    
    let query: any = { published: true };
    if (classId) {
      // Verify enrollment
      if (!user?.classes?.some((c: any) => c.toString() === classId)) {
        res.status(403).json({ message: 'Not enrolled in this class' });
        return;
      }
      query.class = classId;
    } else {
      // Get all classes student is enrolled in
      const classIds = user?.classes || [];
      query.class = { $in: classIds };
    }

    const assignments = await Assignment.find(query)
      .populate('class', 'name subject');
    
    // Get submissions
    const assignmentIds = assignments.map((a) => a._id);
    const submissions = await AssignmentSubmission.find({
      student: req.user!._id,
      assignment: { $in: assignmentIds },
    });

    const assignmentsWithStatus = assignments.map((assignment) => {
      const submission = submissions.find(
        (s) => s.assignment.toString() === assignment._id.toString()
      );
      return {
        ...assignment.toObject(),
        submitted: !!submission,
        submission,
      };
    });

    res.status(200).json({ success: true, data: assignmentsWithStatus });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit assignment
// @route   POST /api/student/assignments/:id/submit
// @access  Private/Student
export const submitAssignment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content } = req.body;
    let fileUrl = '';

    // Handle file upload if present
    if (req.file) {
      fileUrl = `/api/uploads/${req.file.filename}`;
    } else if (req.body.fileUrl) {
      // Fallback to URL if no file uploaded
      fileUrl = req.body.fileUrl;
    }

    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment || !assignment.published) {
      res.status(404).json({ message: 'Assignment not found' });
      return;
    }

    // Check if already submitted
    const existingSubmission = await AssignmentSubmission.findOne({
      student: req.user!._id,
      assignment: req.params.id,
    });

    if (existingSubmission) {
      res.status(400).json({ message: 'Assignment already submitted' });
      return;
    }

    // Check due date
    if (new Date() > assignment.dueDate) {
      res.status(400).json({ message: 'Assignment deadline has passed' });
      return;
    }

    const submission = await AssignmentSubmission.create({
      student: req.user!._id,
      assignment: req.params.id,
      content,
      fileUrl: fileUrl || undefined,
    });

    res.status(201).json({ success: true, data: submission });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get AI feedback for student work
// @route   POST /api/student/ai-feedback
// @access  Private/Student
export const getAIFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { workType, subject, studentWork } = req.body;
    const user = await User.findById(req.user!._id);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Check usage limit
    const now = new Date();
    const lastReset = user.lastResetDate || new Date(0);
    const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

    // Reset counter if a week has passed
    if (daysSinceReset >= 7) {
      user.aiUsesThisWeek = 0;
      user.lastResetDate = now;
    }

    const limit = parseInt(process.env.AI_USES_PER_WEEK || '2');
    if (user.aiUsesThisWeek && user.aiUsesThisWeek >= limit) {
      res.status(429).json({
        message: `You have reached your limit of ${limit} uses this week. Please try again next week.`,
        usesRemaining: 0,
      });
      return;
    }

    // Get prompt template
    const promptTemplate = await PromptTemplate.findOne({
      subject,
      contentType: ContentType.FEEDBACK,
    });

    // Generate feedback
    const feedback = await generateFeedback({
      workType,
      subject,
      studentWork,
      promptTemplate: promptTemplate?.template,
    });

    // Update usage count
    user.aiUsesThisWeek = (user.aiUsesThisWeek || 0) + 1;
    await user.save();

    res.status(200).json({
      success: true,
      data: feedback,
      usesRemaining: limit - user.aiUsesThisWeek,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get AI usage status
// @route   GET /api/student/ai-usage
// @access  Private/Student
export const getAIUsage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const now = new Date();
    const lastReset = user.lastResetDate || new Date(0);
    const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

    // Reset counter if a week has passed
    if (daysSinceReset >= 7) {
      user.aiUsesThisWeek = 0;
      user.lastResetDate = now;
      await user.save();
    }

    const limit = parseInt(process.env.AI_USES_PER_WEEK || '2');
    const usesRemaining = Math.max(0, limit - (user.aiUsesThisWeek || 0));

    res.status(200).json({
      success: true,
      data: {
        usesThisWeek: user.aiUsesThisWeek || 0,
        limit,
        usesRemaining,
        daysUntilReset: Math.max(0, 7 - daysSinceReset),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student performance
// @route   GET /api/student/performance
// @access  Private/Student
export const getPerformance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!._id);
    const classIds = user?.classes || [];

    const quizSubmissions = await QuizSubmission.find({
      student: req.user!._id,
    }).populate('quiz');

    const assignmentSubmissions = await AssignmentSubmission.find({
      student: req.user!._id,
    }).populate('assignment');

    const avgQuizScore = quizSubmissions.length > 0
      ? quizSubmissions.reduce((sum, sub) => sum + sub.score, 0) / quizSubmissions.length
      : 0;

    const avgAssignmentGrade = assignmentSubmissions
      .filter((sub) => sub.graded && sub.grade !== undefined)
      .reduce((sum, sub, _, arr) => sum + (sub.grade || 0) / arr.length, 0);

    res.status(200).json({
      success: true,
      data: {
        avgQuizScore: Math.round(avgQuizScore * 100) / 100,
        avgAssignmentGrade: Math.round(avgAssignmentGrade * 100) / 100,
        totalQuizzes: quizSubmissions.length,
        totalAssignments: assignmentSubmissions.length,
        quizSubmissions,
        assignmentSubmissions,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
