import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IAgent extends Document {
  name: string;
  email: string;
  phone: string;
  title: string;
  photo: string;
  biography: string;
  experienceYears: number;
  specialization: string;
  socialLinks: {
    linkedin?: string;
    instagram?: string;
    twitter?: string;
    website?: string;
  };
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const AgentSchema = new Schema<IAgent>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Senior Luxury Property Advisor',
    },
    photo: {
      type: String,
      default: '/images/agent-elena.jpg',
    },
    biography: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    experienceYears: {
      type: Number,
      default: 5,
      min: 0,
      max: 70,
    },
    specialization: {
      type: String,
      trim: true,
      default: 'Architectural Villas & Penthouses',
    },
    socialLinks: {
      linkedin: { type: String, default: '' },
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

AgentSchema.index({ status: 1, name: 1 });

export const Agent: Model<IAgent> =
  mongoose.models.Agent || mongoose.model<IAgent>('Agent', AgentSchema);
