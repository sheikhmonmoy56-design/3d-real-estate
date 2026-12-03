import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type AppointmentStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Rescheduled'
  | 'Cancelled';

export interface IAppointment extends Document {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  userId?: mongoose.Types.ObjectId;
  propertyId?: mongoose.Types.ObjectId;
  propertyTitle: string;
  agentId?: mongoose.Types.ObjectId;
  scheduledDate: Date;
  timeSlot: string;
  status: AppointmentStatus;
  internalNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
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
      default: 'Private Viewing',
    },
    agentId: {
      type: Schema.Types.ObjectId,
      ref: 'Agent',
      index: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
      index: true,
    },
    timeSlot: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Rescheduled', 'Cancelled'],
      default: 'Pending',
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

AppointmentSchema.index({ status: 1, scheduledDate: 1 });
AppointmentSchema.index({ customerEmail: 1 });

export const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>('Appointment', AppointmentSchema);
