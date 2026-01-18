import mongoose, { Schema } from 'mongoose';
import { IQuiz } from '../types';

const quizSchema = new Schema<IQuiz>(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
    },
    class: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questions: [
      {
        question: {
          type: String,
          required: true,
        },
        options: {
          type: [String],
          required: true,
        },
        correctAnswer: {
          type: Number,
          required: true,
        },
        explanation: {
          type: String,
        },
        type: {
          type: String,
          enum: ['multiple-choice', 'short-answer'],
          default: 'multiple-choice',
        },
      },
    ],
    dueDate: {
      type: Date,
      required: true,
    },
    published: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IQuiz>('Quiz', quizSchema);
