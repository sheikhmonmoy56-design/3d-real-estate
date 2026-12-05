import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ILoginHistoryEntry {
  ip: string;
  userAgent: string;
  loggedInAt: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  status: 'active' | 'suspended';
  avatar?: string;
  phone?: string;
  savedPropertyIds: mongoose.Types.ObjectId[];
  lastLoginAt?: Date;
  loginHistory: ILoginHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const LoginHistorySchema = new Schema<ILoginHistoryEntry>(
  {
    ip: { type: String, default: 'unknown' },
    userAgent: { type: String, default: 'unknown' },
    loggedInAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
      index: true,
    },
    avatar: {
      type: String,
      default: '/images/agent-elena.jpg',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    savedPropertyIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Property',
      },
    ],
    lastLoginAt: {
      type: Date,
    },
    loginHistory: {
      type: [LoginHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ role: 1, status: 1 });
UserSchema.index(
  { role: 1 },
  {
    name: 'unique_single_admin',
    unique: true,
    partialFilterExpression: { role: 'admin' },
  }
);
UserSchema.index({ createdAt: -1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
