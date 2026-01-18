import mongoose, { Schema } from 'mongoose';
import { IPromptTemplate, ContentType } from '../types';

const promptTemplateSchema = new Schema<IPromptTemplate>(
  {
    subject: {
      type: String,
      required: [true, 'Please add a subject'],
    },
    contentType: {
      type: String,
      enum: Object.values(ContentType),
      required: true,
    },
    template: {
      type: String,
      required: [true, 'Please add a template'],
    },
  },
  {
    timestamps: true,
  }
);

// Unique constraint on subject and contentType combination
promptTemplateSchema.index({ subject: 1, contentType: 1 }, { unique: true });

export default mongoose.model<IPromptTemplate>('PromptTemplate', promptTemplateSchema);
