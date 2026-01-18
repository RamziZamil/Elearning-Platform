import mongoose, { Schema } from 'mongoose';
import { IAssignmentSubmission } from '../types';

const assignmentSubmissionSchema = new Schema<IAssignmentSubmission>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignment: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
    },
    content: {
      type: String,
    },
    fileUrl: {
      type: String,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    graded: {
      type: Boolean,
      default: false,
    },
    grade: {
      type: Number,
    },
    feedback: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate submissions
assignmentSubmissionSchema.index({ student: 1, assignment: 1 }, { unique: true });

export default mongoose.model<IAssignmentSubmission>('AssignmentSubmission', assignmentSubmissionSchema);
