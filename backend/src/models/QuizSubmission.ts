import mongoose, { Schema } from 'mongoose';
import { IQuizSubmission } from '../types';

const quizSubmissionSchema = new Schema<IQuizSubmission>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    answers: [
      {
        questionIndex: {
          type: Number,
          required: true,
        },
        answer: {
          type: Schema.Types.Mixed,
          required: true,
        },
      },
    ],
    score: {
      type: Number,
      required: true,
      default: 0,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate submissions
quizSubmissionSchema.index({ student: 1, quiz: 1 }, { unique: true });

export default mongoose.model<IQuizSubmission>('QuizSubmission', quizSubmissionSchema);
