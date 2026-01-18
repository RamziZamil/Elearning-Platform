import mongoose, { Schema } from 'mongoose';
import { IResourceMaterial } from '../types';

const resourceMaterialSchema = new Schema<IResourceMaterial>(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
    },
    subject: {
      type: String,
      required: [true, 'Please add a subject'],
    },
    content: {
      type: String,
      default: '',
    },
    fileUrl: {
      type: String,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IResourceMaterial>('ResourceMaterial', resourceMaterialSchema);
