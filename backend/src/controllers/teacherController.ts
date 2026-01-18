import { Response } from 'express';
import Class from '../models/Class';
import Quiz from '../models/Quiz';
import Assignment from '../models/Assignment';
import FlashcardSet from '../models/FlashcardSet';
import QuizSubmission from '../models/QuizSubmission';
import AssignmentSubmission from '../models/AssignmentSubmission';
import ResourceMaterial from '../models/ResourceMaterial';
import PromptTemplate from '../models/PromptTemplate';
import { AuthRequest } from '../middleware/auth';
import { ContentType } from '../types';
import {
  generateFlashcards,
  generateQuiz,
  generateAssignment,
} from '../services/openaiService';
import {
  sendNewContentNotification,
} from '../services/emailService';
import User from '../models/User';

// @desc    Get teacher's classes
// @route   GET /api/teacher/classes
// @access  Private/Teacher
export const getMyClasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const classes = await Class.find({ teacher: req.user!._id })
      .populate('students', 'name email')
      .populate('teacher', 'name email');
    res.status(200).json({ success: true, data: classes });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get class details
// @route   GET /api/teacher/classes/:id
// @access  Private/Teacher
export const getClassDetails = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate('students', 'name email')
      .populate('teacher', 'name email');

    if (!classData) {
      res.status(404).json({ message: 'Class not found' });
      return;
    }

    // Verify teacher owns this class
    if (classData.teacher._id.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    res.status(200).json({ success: true, data: classData });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get resource materials for subject
// @route   GET /api/teacher/resources
// @access  Private/Teacher
export const getResourceMaterials = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subject } = req.query;
    let query: any = {};
    if (subject) query.subject = subject;

    const resources = await ResourceMaterial.find(query);
    res.status(200).json({ success: true, data: resources });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate flashcards with AI
// @route   POST /api/teacher/flashcards/generate
// @access  Private/Teacher
export const generateFlashcardsWithAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId, topic, numberOfCards, subject, resourceId } = req.body;

    // Verify teacher owns the class
    const classData = await Class.findById(classId);
    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    // Get resource material if specified
    let resourceContent = '';
    if (resourceId) {
      const resource = await ResourceMaterial.findById(resourceId);
      if (resource) resourceContent = resource.content;
    }

    // Get prompt template
    const promptTemplate = await PromptTemplate.findOne({
      subject,
      contentType: ContentType.FLASHCARD,
    });

    // Generate flashcards
    const cards = await generateFlashcards({
      topic,
      numberOfCards,
      subject,
      resourceContent,
      promptTemplate: promptTemplate?.template,
    });

    res.status(200).json({ success: true, data: cards });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create flashcard set
// @route   POST /api/teacher/flashcards
// @access  Private/Teacher
export const createFlashcardSet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, topic, classId, cards, published } = req.body;

    // Verify teacher owns the class
    const classData = await Class.findById(classId);
    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const flashcardSet = await FlashcardSet.create({
      title,
      topic,
      class: classId,
      createdBy: req.user!._id,
      cards,
      published: published || false,
    });

    if (published) {
      // Send notifications to students
      const students = await User.find({ classes: classId });
      for (const student of students) {
        await sendNewContentNotification(
          student.email,
          student.name,
          'Flashcard Set',
          title,
          classData.name
        );
      }
    }

    res.status(201).json({ success: true, data: flashcardSet });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get flashcards for class
// @route   GET /api/teacher/flashcards
// @access  Private/Teacher
export const getFlashcards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId } = req.query;
    let query: any = { createdBy: req.user!._id };
    if (classId) query.class = classId;

    const flashcards = await FlashcardSet.find(query)
      .populate('class', 'name subject');
    res.status(200).json({ success: true, data: flashcards });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate quiz with AI
// @route   POST /api/teacher/quizzes/generate
// @access  Private/Teacher
export const generateQuizWithAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId, topic, numberOfQuestions, subject, resourceId } = req.body;

    // Verify teacher owns the class
    const classData = await Class.findById(classId);
    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    // Get resource material if specified
    let resourceContent = '';
    if (resourceId) {
      const resource = await ResourceMaterial.findById(resourceId);
      if (resource) resourceContent = resource.content;
    }

    // Get prompt template
    const promptTemplate = await PromptTemplate.findOne({
      subject,
      contentType: ContentType.QUIZ,
    });

    // Generate quiz
    const questions = await generateQuiz({
      topic,
      numberOfQuestions,
      subject,
      resourceContent,
      promptTemplate: promptTemplate?.template,
    });

    res.status(200).json({ success: true, data: questions });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create quiz
// @route   POST /api/teacher/quizzes
// @access  Private/Teacher
export const createQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, classId, questions, dueDate, published } = req.body;

    // Verify teacher owns the class
    const classData = await Class.findById(classId);
    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const quiz = await Quiz.create({
      title,
      class: classId,
      createdBy: req.user!._id,
      questions,
      dueDate,
      published: published || false,
    });

    if (published) {
      // Send notifications to students
      const students = await User.find({ classes: classId });
      for (const student of students) {
        await sendNewContentNotification(
          student.email,
          student.name,
          'Quiz',
          title,
          classData.name,
          dueDate
        );
      }
    }

    res.status(201).json({ success: true, data: quiz });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get quizzes for class
// @route   GET /api/teacher/quizzes
// @access  Private/Teacher
export const getQuizzes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId } = req.query;
    let query: any = { createdBy: req.user!._id };
    if (classId) query.class = classId;

    const quizzes = await Quiz.find(query)
      .populate('class', 'name subject');
    res.status(200).json({ success: true, data: quizzes });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get quiz submissions
// @route   GET /api/teacher/quizzes/:id/submissions
// @access  Private/Teacher
export const getQuizSubmissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz || quiz.createdBy.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const submissions = await QuizSubmission.find({ quiz: req.params.id })
      .populate('student', 'name email');
    res.status(200).json({ success: true, data: submissions });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate assignment with AI
// @route   POST /api/teacher/assignments/generate
// @access  Private/Teacher
export const generateAssignmentWithAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId, topic, subject, resourceId } = req.body;

    // Verify teacher owns the class
    const classData = await Class.findById(classId);
    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    // Get resource material if specified
    let resourceContent = '';
    if (resourceId) {
      const resource = await ResourceMaterial.findById(resourceId);
      if (resource) resourceContent = resource.content;
    }

    // Get prompt template
    const promptTemplate = await PromptTemplate.findOne({
      subject,
      contentType: ContentType.ASSIGNMENT,
    });

    // Generate assignment
    const assignment = await generateAssignment({
      topic,
      subject,
      resourceContent,
      promptTemplate: promptTemplate?.template,
    });

    res.status(200).json({ success: true, data: assignment });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create assignment
// @route   POST /api/teacher/assignments
// @access  Private/Teacher
export const createAssignment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, classId, dueDate, attachments, rubric, published } = req.body;

    // Verify teacher owns the class
    const classData = await Class.findById(classId);
    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const assignment = await Assignment.create({
      title,
      description,
      class: classId,
      createdBy: req.user!._id,
      dueDate,
      attachments,
      rubric,
      published: published || false,
    });

    if (published) {
      // Send notifications to students
      const students = await User.find({ classes: classId });
      for (const student of students) {
        await sendNewContentNotification(
          student.email,
          student.name,
          'Assignment',
          title,
          classData.name,
          dueDate
        );
      }
    }

    res.status(201).json({ success: true, data: assignment });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get assignments for class
// @route   GET /api/teacher/assignments
// @access  Private/Teacher
export const getAssignments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classId } = req.query;
    let query: any = { createdBy: req.user!._id };
    if (classId) query.class = classId;

    const assignments = await Assignment.find(query)
      .populate('class', 'name subject');
    res.status(200).json({ success: true, data: assignments });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assignment submissions
// @route   GET /api/teacher/assignments/:id/submissions
// @access  Private/Teacher
export const getAssignmentSubmissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment || assignment.createdBy.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const submissions = await AssignmentSubmission.find({ assignment: req.params.id })
      .populate('student', 'name email');
    res.status(200).json({ success: true, data: submissions });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Grade assignment submission
// @route   PUT /api/teacher/assignments/submissions/:id
// @access  Private/Teacher
export const gradeAssignment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { grade, feedback } = req.body;
    const submission = await AssignmentSubmission.findById(req.params.id)
      .populate('assignment');

    if (!submission) {
      res.status(404).json({ message: 'Submission not found' });
      return;
    }

    const assignment = submission.assignment as any;
    const assignmentDoc = await Assignment.findById(assignment._id);
    if (!assignmentDoc || assignmentDoc.createdBy.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    submission.graded = true;
    if (grade !== undefined) submission.grade = grade;
    if (feedback) submission.feedback = feedback;
    await submission.save();

    // Send notification to student
    const student = await User.findById(submission.student);
    if (student) {
      const classData = await Class.findById(assignmentDoc.class);
      const { sendAssignmentGradedNotification } = await import('../services/emailService');
      await sendAssignmentGradedNotification(
        student.email,
        student.name,
        assignmentDoc.title,
        classData?.name || '',
        grade,
        feedback
      );
    }

    res.status(200).json({ success: true, data: submission });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get class analytics
// @route   GET /api/teacher/classes/:id/analytics
// @access  Private/Teacher
export const getClassAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const classId = req.params.id;
    const classData = await Class.findById(classId);

    if (!classData || classData.teacher.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const quizzes = await Quiz.find({ class: classId, published: true });
    const assignments = await Assignment.find({ class: classId, published: true });
    const submissions = await QuizSubmission.find({
      quiz: { $in: quizzes.map((q) => q._id) },
    });

    const avgScore = submissions.length > 0
      ? submissions.reduce((sum, sub) => sum + sub.score, 0) / submissions.length
      : 0;

    // Question difficulty analysis
    const questionStats: any = {};
    for (const quiz of quizzes) {
      for (let i = 0; i < quiz.questions.length; i++) {
        const key = `${quiz._id}-${i}`;
        questionStats[key] = { correct: 0, total: 0 };
      }
    }

    for (const submission of submissions) {
      const quiz = quizzes.find((q) => q._id.toString() === submission.quiz.toString());
      if (quiz) {
        for (const answer of submission.answers) {
          const key = `${quiz._id}-${answer.questionIndex}`;
          if (questionStats[key]) {
            questionStats[key].total++;
            const correctAnswer = quiz.questions[answer.questionIndex]?.correctAnswer;
            if (answer.answer === correctAnswer) {
              questionStats[key].correct++;
            }
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalQuizzes: quizzes.length,
        totalAssignments: assignments.length,
        avgScore: Math.round(avgScore * 100) / 100,
        questionStats,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
