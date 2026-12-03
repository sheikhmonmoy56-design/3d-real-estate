import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IWebsiteSettings extends Document {
  key: string;
  websiteName: string;
  logoText: string;
  logoUrl: string;
  contactEmail: string;
  phoneNumber: string;
  officeAddress: string;
  socialLinks: {
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
  };
  heroBadge: string;
  heroHeading: string;
  heroHighlight: string;
  heroDescription: string;
  featuredPropertyIds: mongoose.Types.ObjectId[];
  footerContent: string;
  seoDefaults: {
    title: string;
    description: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    websiteName: {
      type: String,
      default: 'ELITE ESTATES',
      trim: true,
    },
    logoText: {
      type: String,
      default: 'ELITE ESTATES',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    contactEmail: {
      type: String,
      default: 'concierge@eliteestates.com',
      trim: true,
    },
    phoneNumber: {
      type: String,
      default: '+1 (310) 555-0194',
      trim: true,
    },
    officeAddress: {
      type: String,
      default: 'Beverly Hills · Malibu · Tribeca · Miami',
      trim: true,
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
      twitter: { type: String, default: 'https://x.com' },
      youtube: { type: String, default: 'https://youtube.com' },
    },
    heroBadge: {
      type: String,
      default: 'EXCLUSIVE REAL ESTATE COLLECTION',
      trim: true,
    },
    heroHeading: {
      type: String,
      default: 'Discover A World',
      trim: true,
    },
    heroHighlight: {
      type: String,
      default: 'Beyond Ordinary.',
      trim: true,
    },
    heroDescription: {
      type: String,
      default:
        'Experience exceptional properties, timeless architecture, and extraordinary living spaces designed for your future.',
      trim: true,
    },
    featuredPropertyIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Property',
      },
    ],
    footerContent: {
      type: String,
      default: '© 2026 ELITE ESTATES',
      trim: true,
    },
    seoDefaults: {
      title: {
        type: String,
        default: 'ELITE ESTATES | Premium Real Estate Experience',
      },
      description: {
        type: String,
        default:
          'Discover your perfect place to call home. Explore extraordinary architectural properties and a new standard of luxury living.',
      },
    },
  },
  {
    timestamps: true,
  }
);

export const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings ||
  mongoose.model<IWebsiteSettings>('WebsiteSettings', WebsiteSettingsSchema);
