import { Document } from 'mongoose';
import mongoose from 'mongoose';

export enum UserRole {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
}

export enum ContentType {
  FLASHCARD = 'flashcard',
  QUIZ = 'quiz',
  ASSIGNMENT = 'assignment',
  FEEDBACK = 'feedback',
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  classes?: mongoose.Types.ObjectId[];
  classesTaught?: mongoose.Types.ObjectId[];
  aiUsesThisWeek?: number;
  lastResetDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

export interface IClass extends Document {
  name: string;
  subject: string;
  teacher: mongoose.Types.ObjectId;
  students: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IFlashcardSet extends Document {
  title: string;
  topic: string;
  class: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  cards: Array<{
    question: string;
    answer: string;
  }>;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuiz extends Document {
  title: string;
  class: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
    type: 'multiple-choice' | 'short-answer';
  }>;
  dueDate: Date;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAssignment extends Document {
  title: string;
  description: string;
  class: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  dueDate: Date;
  attachments?: string[];
  rubric?: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuizSubmission extends Document {
  student: mongoose.Types.ObjectId;
  quiz: mongoose.Types.ObjectId;
  answers: Array<{
    questionIndex: number;
    answer: string | number;
  }>;
  score: number;
  submittedAt: Date;
}

export interface IAssignmentSubmission extends Document {
  student: mongoose.Types.ObjectId;
  assignment: mongoose.Types.ObjectId;
  content?: string;
  fileUrl?: string;
  submittedAt: Date;
  graded: boolean;
  grade?: number;
  feedback?: string;
}

export interface IPromptTemplate extends Document {
  subject: string;
  contentType: ContentType;
  template: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IResourceMaterial extends Document {
  title: string;
  subject: string;
  content: string;
  fileUrl?: string;
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
