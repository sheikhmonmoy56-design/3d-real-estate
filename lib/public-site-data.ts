import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seed';
import { Property } from '@/models/Property';
import { Agent } from '@/models/Agent';
import { WebsiteSettings } from '@/models/WebsiteSettings';
import {
  LUXURY_PROPERTIES,
  type LuxuryProperty,
  type PropertyCategoryType,
  type ListingMode,
} from '@/lib/properties-catalog';

export interface PublicSiteSettings {
  websiteName: string;
  logoText: string;
  logoUrl: string;
  contactEmail: string;
  phoneNumber: string;
  officeAddress: string;
  heroBadge: string;
  heroHeading: string;
  heroHighlight: string;
  heroDescription: string;
  footerContent: string;
}

const DEFAULT_PUBLIC_SETTINGS: PublicSiteSettings = {
  websiteName: 'ELITE ESTATES',
  logoText: 'ELITE ESTATES',
  logoUrl: '',
  contactEmail: 'concierge@eliteestates.com',
  phoneNumber: '+1 (310) 555-0194',
  officeAddress: 'Beverly Hills · Malibu · Tribeca · Miami',
  heroBadge: 'MALIBU · TRIBECA · MIAMI · ASPEN',
  heroHeading: 'Private Homes',
  heroHighlight: 'Coast to Skyline.',
  heroDescription:
    'Direct representation for coastal villas, waterfront compounds, and full-floor penthouses across our four flagship markets.',
  footerContent: '© 2026 ELITE ESTATES',
};

async function fetchCachedStorefrontData(): Promise<{
  settings: PublicSiteSettings;
  properties: LuxuryProperty[];
}> {
  'use cache';
  cacheLife('minutes');
  cacheTag('storefront');

  await connectToDatabase();
  await ensureSeedData();

  const [settingsDoc, propDocs, agentDocs] = await Promise.all([
    WebsiteSettings.findOne({ key: 'default' })
      .select(
        'websiteName logoText logoUrl contactEmail phoneNumber officeAddress heroBadge heroHeading heroHighlight heroDescription footerContent'
      )
      .lean(),
    Property.find({ status: 'active' })
      .sort({ featured: -1, createdAt: -1 })
      .select(
        'slug title subtitle description location.city location.state location.country location.neighborhood address propertyType listingType price priceDisplay bedrooms bathrooms areaSqFt yearBuilt parking architectName images featuredImage amenities modelUrl agentId'
      )
      .lean(),
    Agent.find().select('name title phone photo').lean(),
  ]);

  const settings: PublicSiteSettings = settingsDoc
    ? {
        websiteName: settingsDoc.websiteName || DEFAULT_PUBLIC_SETTINGS.websiteName,
        logoText: settingsDoc.logoText || DEFAULT_PUBLIC_SETTINGS.logoText,
        logoUrl: settingsDoc.logoUrl || '',
        contactEmail: settingsDoc.contactEmail || DEFAULT_PUBLIC_SETTINGS.contactEmail,
        phoneNumber: settingsDoc.phoneNumber || DEFAULT_PUBLIC_SETTINGS.phoneNumber,
        officeAddress: settingsDoc.officeAddress || DEFAULT_PUBLIC_SETTINGS.officeAddress,
        heroBadge: settingsDoc.heroBadge || DEFAULT_PUBLIC_SETTINGS.heroBadge,
        heroHeading: settingsDoc.heroHeading || DEFAULT_PUBLIC_SETTINGS.heroHeading,
        heroHighlight: settingsDoc.heroHighlight || DEFAULT_PUBLIC_SETTINGS.heroHighlight,
        heroDescription:
          settingsDoc.heroDescription || DEFAULT_PUBLIC_SETTINGS.heroDescription,
        footerContent: settingsDoc.footerContent || DEFAULT_PUBLIC_SETTINGS.footerContent,
      }
    : DEFAULT_PUBLIC_SETTINGS;

  if (!propDocs || propDocs.length === 0) {
    return { settings, properties: LUXURY_PROPERTIES };
  }

  const agentMap = new Map(agentDocs.map((a) => [String(a._id), a]));

  const properties: LuxuryProperty[] = propDocs.map((p) => {
    const ag = p.agentId ? agentMap.get(String(p.agentId)) : undefined;
    return {
      id: String(p._id),
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle || '',
      description: p.description,
      location: p.location?.city || '',
      state: p.location?.state || '',
      country: p.location?.country || '',
      neighborhood: p.location?.neighborhood || p.location?.city || '',
      address: p.address || '',
      propertyType: (p.propertyType || 'Modern Villa') as PropertyCategoryType,
      mode: (p.listingType || 'Buy') as ListingMode,
      price: p.price,
      priceDisplay: p.priceDisplay,
      beds: p.bedrooms,
      baths: p.bathrooms,
      areaSqFt: p.areaSqFt,
      yearBuilt: p.yearBuilt,
      parking: typeof p.parking === 'number' ? p.parking : undefined,
      architect: p.architectName || 'Atelier Valois & Partners',
      images: p.images?.length
        ? p.images
        : [p.featuredImage || '/images/villa-azure.jpg'],
      features: p.amenities || [],
      modelUrl: p.modelUrl || '',
      agent: {
        name: ag?.name || 'Elena Vance',
        role: ag?.title || 'Managing Partner · Architectural Estates',
        phone: ag?.phone || '+1 (310) 555-0194',
        image: ag?.photo || '/images/agent-elena.jpg',
      },
    };
  });

  return { settings, properties };
}

export async function getPublicStorefrontData(): Promise<{
  settings: PublicSiteSettings;
  properties: LuxuryProperty[];
}> {
  try {
    return await fetchCachedStorefrontData();
  } catch (err) {
    console.error('Public storefront DB load failed; using static fallback:', err);
    return {
      settings: DEFAULT_PUBLIC_SETTINGS,
      properties: LUXURY_PROPERTIES,
    };
  }
}

function getSimilarityScore(base: LuxuryProperty, candidate: LuxuryProperty): number {
  let score = 0;
  if (candidate.propertyType === base.propertyType) score += 4;
  if (candidate.mode === base.mode) score += 3;
  if (
    candidate.location &&
    base.location &&
    candidate.location.toLowerCase() === base.location.toLowerCase()
  ) {
    score += 2;
  }
  if (base.price > 0 && candidate.price > 0) {
    const ratio = candidate.price / base.price;
    if (ratio >= 0.5 && ratio <= 1.5) score += 1;
  }
  return score;
}

export async function getPublicPropertyDetailData(idOrSlug: string): Promise<{
  settings: PublicSiteSettings;
  property: LuxuryProperty | null;
  similarProperties: LuxuryProperty[];
}> {
  let decoded = idOrSlug;
  try {
    decoded = decodeURIComponent(idOrSlug);
  } catch {
    decoded = idOrSlug;
  }
  const normalized = decoded.trim().toLowerCase();
  const { settings, properties } = await getPublicStorefrontData();

  const property =
    properties.find(
      (p) =>
        p.id.toLowerCase() === normalized ||
        (p.slug && p.slug.toLowerCase() === normalized)
    ) ?? null;

  if (!property) {
    return { settings, property: null, similarProperties: [] };
  }

  const similarProperties = properties
    .filter((candidate) => candidate.id !== property.id)
    .map((candidate) => ({
      candidate,
      score: getSimilarityScore(property, candidate),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.candidate);

  return { settings, property, similarProperties };
}
