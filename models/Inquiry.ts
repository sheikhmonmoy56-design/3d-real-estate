import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface IInquiry extends Document {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  userId?: mongoose.Types.ObjectId;
  propertyId?: mongoose.Types.ObjectId;
  propertyTitle: string;
  message: string;
  status: InquiryStatus;
  internalNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    customerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      trim: true,
      default: '',
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      index: true,
    },
    propertyTitle: {
      type: String,
      trim: true,
      default: 'General Inquiry',
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Completed', 'Cancelled'],
      default: 'New',
      index: true,
    },
    internalNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
  }
);

InquirySchema.index({ status: 1, createdAt: -1 });
InquirySchema.index({ customerEmail: 1 });

export const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry || mongoose.model<IInquiry>('Inquiry', InquirySchema);
