import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type PropertyListingType = 'Buy' | 'Rent' | 'Private Lease';
export type PropertyStatus = 'draft' | 'active' | 'pending' | 'sold' | 'rented';

export interface IProperty extends Document {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  propertyType: string;
  categoryId?: mongoose.Types.ObjectId;
  listingType: PropertyListingType;
  status: PropertyStatus;
  featured: boolean;
  price: number;
  priceDisplay: string;
  location: {
    city: string;
    state: string;
    country: string;
    neighborhood: string;
  };
  address: string;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  yearBuilt: number;
  parking: number;
  amenities: string[];
  images: string[];
  featuredImage: string;
  modelUrl?: string;
  agentId?: mongoose.Types.ObjectId;
  architectName?: string;
  views: number;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    propertyType: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      index: true,
    },
    listingType: {
      type: String,
      enum: ['Buy', 'Rent', 'Private Lease'],
      default: 'Buy',
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'pending', 'sold', 'rented'],
      default: 'active',
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    priceDisplay: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      city: { type: String, required: true, trim: true },
      state: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: 'United States' },
      neighborhood: { type: String, trim: true, default: '' },
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    bedrooms: {
      type: Number,
      required: true,
      min: 0,
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 0,
    },
    areaSqFt: {
      type: Number,
      required: true,
      min: 100,
    },
    yearBuilt: {
      type: Number,
      required: true,
      min: 1850,
      max: 2035,
    },
    parking: {
      type: Number,
      default: 2,
      min: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    featuredImage: {
      type: String,
      default: '/images/villa-azure.jpg',
    },
    modelUrl: {
      type: String,
      default: '',
    },
    agentId: {
      type: Schema.Types.ObjectId,
      ref: 'Agent',
      index: true,
    },
    architectName: {
      type: String,
      default: 'Atelier Valois & Partners',
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      keywords: { type: [String], default: [] },
    },
  },
  {
    timestamps: true,
  }
);

PropertySchema.index({ status: 1, featured: -1, createdAt: -1 });
PropertySchema.index({ 'location.city': 1, listingType: 1, price: 1 });
PropertySchema.index({ title: 'text', description: 'text', address: 'text', 'location.city': 'text' });

export const Property: Model<IProperty> =
  mongoose.models.Property ||
  mongoose.model<IProperty>('Property', PropertySchema);
