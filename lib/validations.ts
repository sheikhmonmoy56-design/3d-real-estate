import { z } from 'zod';

export const propertyFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  subtitle: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().min(20, 'Description must be at least 20 characters'),
  propertyType: z.string().trim().min(2, 'Property type is required'),
  categoryId: z.string().trim().optional().default(''),
  listingType: z.enum(['Buy', 'Rent', 'Private Lease']),
  status: z.enum(['draft', 'active', 'pending', 'sold', 'rented']),
  featured: z.boolean(),
  price: z.number().min(1, 'Price must be greater than 0'),
  priceDisplay: z.string().trim().optional().default(''),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().optional().default(''),
  country: z.string().trim().min(2, 'Country is required'),
  neighborhood: z.string().trim().optional().default(''),
  address: z.string().trim().min(4, 'Street address is required'),
  bedrooms: z.number().min(0).max(50),
  bathrooms: z.number().min(0).max(50),
  areaSqFt: z.number().min(100, 'Area must be at least 100 sq ft'),
  yearBuilt: z.number().min(1850).max(2035),
  parking: z.number().min(0).max(30),
  amenities: z.array(z.string().trim()),
  images: z.array(z.string().trim()),
  featuredImage: z.string().trim().optional().default(''),
  modelUrl: z.string().trim().optional().default(''),
  agentId: z.string().trim().optional().default(''),
  architectName: z.string().trim().optional().default('Atelier Valois & Partners'),
  metaTitle: z.string().trim().max(160).optional().default(''),
  metaDescription: z.string().trim().max(320).optional().default(''),
  keywords: z.string().trim().optional().default(''),
});

export type PropertyFormValues = z.infer<typeof propertyFormSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, or hyphens'),
  description: z.string().trim().max(500).optional().default(''),
  image: z.string().trim().optional().default('/images/villa-azure.jpg'),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

export const agentSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(6, 'Phone number is required'),
  title: z.string().trim().min(2).max(120).default('Senior Property Advisor'),
  photo: z.string().trim().optional().default('/images/agent-elena.jpg'),
  biography: z.string().trim().max(2000).optional().default(''),
  experienceYears: z.coerce.number().min(0).max(70).default(5),
  specialization: z.string().trim().max(150).optional().default('Luxury Residences'),
  linkedin: z.string().trim().optional().default(''),
  instagram: z.string().trim().optional().default(''),
  twitter: z.string().trim().optional().default(''),
  website: z.string().trim().optional().default(''),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Progress', 'Completed', 'Cancelled']),
  internalNotes: z.string().trim().max(2000).optional().default(''),
});

export const appointmentUpdateSchema = z.object({
  status: z.enum(['Pending', 'Approved', 'Rejected', 'Rescheduled', 'Cancelled']),
  agentId: z.string().trim().optional().default(''),
  scheduledDate: z.string().trim().optional(),
  timeSlot: z.string().trim().optional(),
  internalNotes: z.string().trim().max(2000).optional().default(''),
});

export const reviewUpdateSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  featured: z.boolean().optional(),
});

export const websiteSettingsSchema = z.object({
  websiteName: z.string().trim().min(2).max(80),
  logoText: z.string().trim().min(2).max(80),
  logoUrl: z.string().trim().optional().default(''),
  contactEmail: z.string().trim().email(),
  phoneNumber: z.string().trim().min(6).max(40),
  officeAddress: z.string().trim().min(4).max(200),
  instagram: z.string().trim().optional().default(''),
  linkedin: z.string().trim().optional().default(''),
  twitter: z.string().trim().optional().default(''),
  youtube: z.string().trim().optional().default(''),
  heroBadge: z.string().trim().min(2).max(100),
  heroHeading: z.string().trim().min(2).max(120),
  heroHighlight: z.string().trim().min(2).max(120),
  heroDescription: z.string().trim().min(10).max(400),
  featuredPropertyIds: z.array(z.string()).default([]),
  footerContent: z.string().trim().min(2).max(200),
  seoTitle: z.string().trim().min(2).max(160),
  seoDescription: z.string().trim().min(10).max(320),
});

export const adminProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional().default(''),
  avatar: z.string().trim().optional().default(''),
});

export const adminPasswordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const publicInquirySchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().max(40).optional().default(''),
  propertyId: z.string().trim().optional(),
  propertyTitle: z.string().trim().max(150).optional().default('General Inquiry'),
  message: z.string().trim().min(5).max(2500),
});

export const publicAppointmentSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().max(40).optional().default(''),
  propertyId: z.string().trim().optional(),
  propertyTitle: z.string().trim().max(150).optional().default('Private Viewing'),
  scheduledDate: z.string().trim().min(4),
  timeSlot: z.string().trim().min(2).default('11:00 AM'),
});

export const clientRegisterSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().email('Please enter a valid email address'),
    phone: z.string().trim().max(40).optional().default(''),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
