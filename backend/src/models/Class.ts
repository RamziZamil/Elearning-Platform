import mongoose, { Schema } from 'mongoose';
import { IClass } from '../types';

const classSchema = new Schema<IClass>(
  {
    name: {
      type: String,
      required: [true, 'Please add a class name'],
    },
    subject: {
      type: String,
      required: [true, 'Please add a subject'],
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    students: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IClass>('Class', classSchema);
