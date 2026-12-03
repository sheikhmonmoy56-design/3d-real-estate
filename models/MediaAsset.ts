import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type MediaType = 'image' | 'model3d';
export type MediaStorageProvider = 'cloudinary' | 'local';

export interface IMediaAsset extends Document {
  filename: string;
  url: string;
  publicId?: string;
  storageProvider: MediaStorageProvider;
  mediaType: MediaType;
  folder: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      trim: true,
      default: '',
    },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'local'],
      default: 'local',
    },
    mediaType: {
      type: String,
      enum: ['image', 'model3d'],
      default: 'image',
      index: true,
    },
    folder: {
      type: String,
      trim: true,
      default: 'properties',
      index: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 0,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

MediaAssetSchema.index({ mediaType: 1, folder: 1, createdAt: -1 });

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset ||
  mongoose.model<IMediaAsset>('MediaAsset', MediaAssetSchema);
