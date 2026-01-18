import mongoose, { Schema } from 'mongoose';
import { IFlashcardSet } from '../types';

const flashcardSetSchema = new Schema<IFlashcardSet>(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
    },
    topic: {
      type: String,
      required: [true, 'Please add a topic'],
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
    cards: [
      {
        question: {
          type: String,
          required: true,
        },
        answer: {
          type: String,
          required: true,
        },
      },
    ],
    published: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IFlashcardSet>('FlashcardSet', flashcardSetSchema);
