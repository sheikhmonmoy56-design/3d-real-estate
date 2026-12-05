import 'server-only';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';
import { Category } from '@/models/Category';
import { Agent } from '@/models/Agent';
import { Property } from '@/models/Property';
import { Inquiry } from '@/models/Inquiry';
import { Appointment } from '@/models/Appointment';
import { Review } from '@/models/Review';
import { MediaAsset } from '@/models/MediaAsset';
import { WebsiteSettings } from '@/models/WebsiteSettings';
import { ActivityLog } from '@/models/ActivityLog';

declare global {
  var _eliteSeedDone: boolean | undefined;
  var _eliteSeedPromise: Promise<void> | null | undefined;
}

async function runSeed(): Promise<void> {
  await connectToDatabase();

  // Check core entities in one parallel round-trip before falling back to seeding
  const [existingAdmin, settingsExist, existingPropCount] = await Promise.all([
    User.findOne({ role: 'admin' }).select('_id email name').lean(),
    WebsiteSettings.exists({ key: 'default' }),
    Property.estimatedDocumentCount(),
  ]);

  let adminUser: { _id: unknown; email?: string; name?: string } | null = existingAdmin;

  // 1. Ensure at least one active Admin exists (never exposed publicly)
  if (!adminUser) {
    const adminEmail = (
      process.env.SEED_ADMIN_EMAIL || 'admin@eliteestates.com'
    )
      .trim()
      .toLowerCase();
    const adminPass =
      process.env.SEED_ADMIN_PASSWORD || 'Admin@Elite2026!';
    const passwordHash = await bcrypt.hash(adminPass, 10);

    adminUser = await User.create({
      name: 'Alexander Vance',
      email: adminEmail,
      passwordHash,
      role: 'admin',
      status: 'active',
      avatar: '/images/agent-elena.jpg',
      phone: '+1 (310) 555-0100',
    });
  }

  // 2. Ensure WebsiteSettings singleton exists
  if (!settingsExist) {
    await WebsiteSettings.create({
      key: 'default',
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
      seoDefaults: {
        title: 'ELITE ESTATES | Premium Real Estate Experience',
        description:
          'Discover your perfect place to call home. Explore extraordinary architectural properties and a new standard of luxury living.',
      },
    });
  }

  // Short-circuit rest if catalog is already initialized
  if (existingPropCount > 0) {
    return;
  }

  // 3. Seed Categories
  const categoryDocs = await Category.insertMany([
    {
      name: 'Luxury Villas',
      slug: 'luxury-villas',
      description: 'Architectural coastal and hillside villas with private pools and panoramic glazing.',
      image: '/images/villa-azure.jpg',
      isActive: true,
      displayOrder: 1,
    },
    {
      name: 'Penthouses',
      slug: 'penthouses',
      description: 'Full-floor sky residences with private terraces and metropolitan views.',
      image: '/images/penthouse-celeste.jpg',
      isActive: true,
      displayOrder: 2,
    },
    {
      name: 'Waterfront Properties',
      slug: 'waterfront-properties',
      description: 'Deepwater estates and private marina residences with oceanfront access.',
      image: '/images/waterfront-cove.jpg',
      isActive: true,
      displayOrder: 3,
    },
    {
      name: 'Apartments',
      slug: 'apartments',
      description: 'Turnkey designer residences and architectural tower suites.',
      image: '/images/interior-suite.jpg',
      isActive: true,
      displayOrder: 4,
    },
    {
      name: 'Family Homes',
      slug: 'family-homes',
      description: 'Expansive sunlit compounds crafted for multi-generational living.',
      image: '/images/interior-atrium.jpg',
      isActive: true,
      displayOrder: 5,
    },
    {
      name: 'Commercial Properties',
      slug: 'commercial-properties',
      description: 'Flagship glass headquarters, boutique galleries, and architectural retail.',
      image: '/images/pavilion-horizon.jpg',
      isActive: true,
      displayOrder: 6,
    },
  ]);

  const catBySlug = new Map(categoryDocs.map((c) => [c.slug, c._id]));

  // 4. Seed Agents
  const agentDocs = await Agent.insertMany([
    {
      name: 'Elena Vance',
      email: 'elena.vance@eliteestates.com',
      phone: '+1 (310) 555-0194',
      title: 'Managing Partner · Architectural Estates',
      photo: '/images/agent-elena.jpg',
      biography:
        'Over 15 years advising architectural collectors and private estates across Malibu, Beverly Hills, and European coastal enclaves.',
      experienceYears: 15,
      specialization: 'Modern Coastal Villas & Glass Pavilions',
      socialLinks: {
        linkedin: 'https://linkedin.com',
        instagram: 'https://instagram.com',
      },
      status: 'active',
    },
    {
      name: 'Marcus Sterling',
      email: 'marcus.sterling@eliteestates.com',
      phone: '+1 (305) 555-0172',
      title: 'Senior Waterfront Estate Director',
      photo: '/images/agent-marcus.jpg',
      biography:
        'Specializing in deepwater yacht estates, gated island compounds, and resort-scale waterfront developments in South Florida.',
      experienceYears: 12,
      specialization: 'Waterfront Estates & Private Marinas',
      socialLinks: {
        linkedin: 'https://linkedin.com',
        instagram: 'https://instagram.com',
      },
      status: 'active',
    },
    {
      name: 'Sophia Laurent',
      email: 'sophia.laurent@eliteestates.com',
      phone: '+1 (212) 555-0148',
      title: 'Director of Global Penthouses',
      photo: '/images/agent-sophia.jpg',
      biography:
        'Curator of trophy sky residences, private leases, and architectural penthouses in Manhattan and Alpine resorts.',
      experienceYears: 10,
      specialization: 'Sky Penthouses & Executive Leases',
      socialLinks: {
        linkedin: 'https://linkedin.com',
        instagram: 'https://instagram.com',
      },
      status: 'active',
    },
  ]);

  const elenaId = agentDocs[0]._id;
  const marcusId = agentDocs[1]._id;
  const sophiaId = agentDocs[2]._id;

  // 5. Seed Properties (matching the public portfolio seamlessly)
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86_400_000);

  const propertyDocs = await Property.insertMany([
    {
      title: 'Villa Azure Cantilever',
      slug: 'villa-azure-cantilever',
      subtitle: 'Architectural Limestone & Glass Sanctuary Above Coastal Bluffs',
      description:
        'Suspended gracefully above the ocean horizon, Villa Azure Cantilever pairs post-tensioned white limestone slabs with floor-to-ceiling low-iron glass walls, an 80-foot zero-edge sapphire infinity pool, and landscaped Mediterranean terraces.',
      propertyType: 'Modern Villa',
      categoryId: catBySlug.get('luxury-villas'),
      listingType: 'Buy',
      status: 'active',
      featured: true,
      price: 18500000,
      priceDisplay: '$18,500,000',
      location: {
        city: 'Malibu Coast, CA',
        state: 'CA',
        country: 'United States',
        neighborhood: 'Point Dume · Malibu',
      },
      address: '29400 Pacific Coast Crest, Malibu, CA',
      bedrooms: 6,
      bathrooms: 8,
      areaSqFt: 9400,
      yearBuilt: 2025,
      parking: 6,
      amenities: [
        '80-ft Zero-Edge Infinity Pool',
        'Motorized Glass Curtain Walls',
        'Subterranean 6-Car Gallery',
        'Thermal Wellness Spa & Sauna',
      ],
      images: ['/images/villa-azure.jpg', '/images/interior-atrium.jpg', '/images/interior-suite.jpg'],
      featuredImage: '/images/villa-azure.jpg',
      agentId: elenaId,
      architectName: 'Atelier Valois & Partners',
      views: 1420,
      seo: {
        metaTitle: 'Villa Azure Cantilever | ELITE ESTATES',
        metaDescription: 'Modern coastal luxury villa in Malibu with zero-edge infinity pool.',
        keywords: ['malibu villa', 'modern architecture', 'luxury estate'],
      },
      createdAt: daysAgo(45),
    },
    {
      title: 'Penthouse Celeste Crown',
      slug: 'penthouse-celeste-crown',
      subtitle: 'Full-Floor Sky Residence with Private Plunge Pool & 360° Vista',
      description:
        'Crowning Tribeca’s premier glass tower, Penthouse Celeste spans 7,800 interior square feet wrapped by landscaped sky terraces, brushed silver railings, and a heated infinity plunge pool overlooking the skyline.',
      propertyType: 'Sky Penthouse',
      categoryId: catBySlug.get('penthouses'),
      listingType: 'Buy',
      status: 'active',
      featured: true,
      price: 24900000,
      priceDisplay: '$24,900,000',
      location: {
        city: 'Tribeca, New York',
        state: 'NY',
        country: 'United States',
        neighborhood: 'Tribeca · Manhattan',
      },
      address: '88 Vestry Tower PH, New York, NY',
      bedrooms: 5,
      bathrooms: 6.5,
      areaSqFt: 7800,
      yearBuilt: 2026,
      parking: 3,
      amenities: [
        'Heated Rooftop Sky Plunge Pool',
        'Private Dual-Elevator Vestibule',
        '22-ft Skylight Great Room',
        '24/7 White-Glove Concierge',
      ],
      images: ['/images/penthouse-celeste.jpg', '/images/interior-suite.jpg', '/images/interior-atrium.jpg'],
      featuredImage: '/images/penthouse-celeste.jpg',
      agentId: sophiaId,
      architectName: 'Kurokawa & Sterling Studio',
      views: 1185,
      createdAt: daysAgo(38),
    },
    {
      title: 'The Sovereign Waterfront Compound',
      slug: 'the-sovereign-waterfront-compound',
      subtitle: 'Twin-Pavilion Oceanfront Estate with Courtyard Reflecting Pool',
      description:
        'Set on a gated peninsula in Miami Beach, The Sovereign unites twin architectural limestone pavilions across a central glass skybridge and calm reflecting pool with unobstructed bayfront panoramas.',
      propertyType: 'Waterfront Estate',
      categoryId: catBySlug.get('waterfront-properties'),
      listingType: 'Buy',
      status: 'active',
      featured: true,
      price: 31500000,
      priceDisplay: '$31,500,000',
      location: {
        city: 'Miami Beach, FL',
        state: 'FL',
        country: 'United States',
        neighborhood: 'Star Island · Miami Beach',
      },
      address: '14 Star Island Drive, Miami Beach, FL',
      bedrooms: 8,
      bathrooms: 10,
      areaSqFt: 14200,
      yearBuilt: 2025,
      parking: 8,
      amenities: [
        '110-ft Deepwater Yacht Berth',
        'Central Glazed Skybridge Atrium',
        'Reflecting Basin Courtyard',
        'Private Guest Pavilion',
      ],
      images: ['/images/estate-sovereign.jpg', '/images/waterfront-cove.jpg', '/images/interior-atrium.jpg'],
      featuredImage: '/images/estate-sovereign.jpg',
      agentId: marcusId,
      architectName: 'Studio Bellini Miami',
      views: 1640,
      createdAt: daysAgo(30),
    },
    {
      title: 'Horizon Cliffside Glass Pavilion',
      slug: 'horizon-cliffside-glass-pavilion',
      subtitle: 'Sculptural Cantilevered Residence Overlooking Sapphire Waters',
      description:
        'Anchored gracefully above coastal sandstone bluffs, Horizon Cliffside Pavilion achieves effortless weightlessness with wraparound glass walls, brushed silver columns, and a 65-foot infinity lap pool.',
      propertyType: 'Glass Pavilion',
      categoryId: catBySlug.get('luxury-villas'),
      listingType: 'Buy',
      status: 'active',
      featured: false,
      price: 7450000,
      priceDisplay: '$7,450,000',
      location: {
        city: 'Beverly Hills, CA',
        state: 'CA',
        country: 'United States',
        neighborhood: 'Trousdale Estates · Beverly Hills',
      },
      address: '1120 Loma Vista Crest, Beverly Hills, CA',
      bedrooms: 5,
      bathrooms: 6,
      areaSqFt: 6950,
      yearBuilt: 2025,
      parking: 4,
      amenities: [
        '65-ft Cliffside Lap Pool',
        'Wraparound Acoustic Glazing',
        'Floating Walnut & Steel Staircase',
        'Smart Climate & Lighting Suite',
      ],
      images: ['/images/pavilion-horizon.jpg', '/images/interior-atrium.jpg', '/images/villa-azure.jpg'],
      featuredImage: '/images/pavilion-horizon.jpg',
      agentId: elenaId,
      architectName: 'Nordic Form Collective',
      views: 890,
      createdAt: daysAgo(24),
    },
    {
      title: 'Lumina Marina Cove Villa',
      slug: 'lumina-marina-cove-villa',
      subtitle: 'Turnkey Waterfront Residence with Private Yacht Dock & Loggia',
      description:
        'Crafted for effortless coastal living, Lumina Marina Cove pairs crisp white stucco and silver architectural louvers with a private marina dock, courtyard water garden, and resort infinity terrace.',
      propertyType: 'Waterfront Estate',
      categoryId: catBySlug.get('waterfront-properties'),
      listingType: 'Rent',
      status: 'active',
      featured: false,
      price: 48000,
      priceDisplay: '$48,000/mo',
      location: {
        city: 'Miami Beach, FL',
        state: 'FL',
        country: 'United States',
        neighborhood: 'Sunset Islands · Miami Beach',
      },
      address: '2108 Sunset Island Blvd, Miami Beach, FL',
      bedrooms: 5,
      bathrooms: 5.5,
      areaSqFt: 6200,
      yearBuilt: 2024,
      parking: 4,
      amenities: [
        'Private 75-ft Yacht Slip',
        'Motorized Silver Sun Louvers',
        'Turnkey Italian Furnishings',
        'Weekly Concierge & Pool Service',
      ],
      images: ['/images/waterfront-cove.jpg', '/images/interior-suite.jpg', '/images/interior-atrium.jpg'],
      featuredImage: '/images/waterfront-cove.jpg',
      agentId: marcusId,
      architectName: 'Atelier Valois & Partners',
      views: 745,
      createdAt: daysAgo(18),
    },
    {
      title: 'Crestline Modern Glass Residence',
      slug: 'crestline-modern-glass-residence',
      subtitle: 'Private Contemporary Sanctuary Framed by Alpine & Sky Vistas',
      description:
        'Designed for year-round serene retreats, Crestline blends radiant limestone flooring, expansive architectural glass walls, warm interior suites, and private terraced entertaining decks.',
      propertyType: 'Modern Villa',
      categoryId: catBySlug.get('family-homes'),
      listingType: 'Buy',
      status: 'pending',
      featured: false,
      price: 2950000,
      priceDisplay: '$2,950,000',
      location: {
        city: 'Aspen, CO',
        state: 'CO',
        country: 'United States',
        neighborhood: 'Red Mountain · Aspen',
      },
      address: '410 Red Mountain Ridge, Aspen, CO',
      bedrooms: 4,
      bathrooms: 4.5,
      areaSqFt: 4850,
      yearBuilt: 2025,
      parking: 3,
      amenities: [
        'Radiant Heated Limestone Floors',
        'Double-Height Marble Salon',
        'Heated Outdoor Lounge Deck',
        'Private 3-Car Heated Garage',
      ],
      images: ['/images/interior-atrium.jpg', '/images/interior-suite.jpg', '/images/pavilion-horizon.jpg'],
      featuredImage: '/images/interior-atrium.jpg',
      agentId: sophiaId,
      architectName: 'Vance & Associates',
      views: 610,
      createdAt: daysAgo(12),
    },
    {
      title: 'Beverly Crest Sky Residence',
      slug: 'beverly-crest-sky-residence',
      subtitle: 'Sunlit Architectural Residence with Private Terrace & Gallery Wing',
      description:
        'An accessible entry into ELITE ESTATES’ curated architectural portfolio, featuring crisp white minimalism, custom silver hardware, and serene landscaped courtyard views.',
      propertyType: 'Sky Penthouse',
      categoryId: catBySlug.get('apartments'),
      listingType: 'Buy',
      status: 'active',
      featured: false,
      price: 920000,
      priceDisplay: '$920,000',
      location: {
        city: 'Beverly Hills, CA',
        state: 'CA',
        country: 'United States',
        neighborhood: 'Beverly Crest · Los Angeles',
      },
      address: '9420 Beverly Crest Way, Los Angeles, CA',
      bedrooms: 2,
      bathrooms: 2.5,
      areaSqFt: 2150,
      yearBuilt: 2025,
      parking: 2,
      amenities: [
        'Custom Silver Architectural Trim',
        'Floor-to-Ceiling Terrace Sliders',
        '24-Hour Valet & Security',
        'Designer Marble Bath Suite',
      ],
      images: ['/images/interior-suite.jpg', '/images/penthouse-celeste.jpg', '/images/villa-azure.jpg'],
      featuredImage: '/images/interior-suite.jpg',
      agentId: elenaId,
      architectName: 'Atelier Valois & Partners',
      views: 530,
      createdAt: daysAgo(7),
    },
    {
      title: 'Hudson Terrace Glass Suite',
      slug: 'hudson-terrace-glass-suite',
      subtitle: 'Executive Seasonal & Annual Lease in Iconic Glass Tower',
      description:
        'Available for immediate executive occupancy, offering museum-quiet acoustic glazing, sunlit panoramic living rooms, private terrace dining, and dedicated concierge support.',
      propertyType: 'Glass Pavilion',
      categoryId: catBySlug.get('commercial-properties'),
      listingType: 'Private Lease',
      status: 'rented',
      featured: false,
      price: 26500,
      priceDisplay: '$26,500/mo',
      location: {
        city: 'Tribeca, New York',
        state: 'NY',
        country: 'United States',
        neighborhood: 'North Tribeca · Manhattan',
      },
      address: '450 Washington Street Suite PH2, New York, NY',
      bedrooms: 3,
      bathrooms: 3.5,
      areaSqFt: 3400,
      yearBuilt: 2025,
      parking: 2,
      amenities: [
        'Private Sky Dining Loggia',
        'Turnkey Bespoke Interiors',
        'Direct Private Elevator Access',
        'Private Wine & Wellness Lounge',
      ],
      images: ['/images/penthouse-celeste.jpg', '/images/interior-atrium.jpg', '/images/interior-suite.jpg'],
      featuredImage: '/images/penthouse-celeste.jpg',
      agentId: sophiaId,
      architectName: 'Kurokawa & Sterling Studio',
      views: 492,
      createdAt: daysAgo(3),
    },
  ]);

  // Set default featured properties on settings
  await WebsiteSettings.updateOne(
    { key: 'default' },
    {
      $set: {
        featuredPropertyIds: [
          propertyDocs[0]._id,
          propertyDocs[1]._id,
          propertyDocs[2]._id,
        ],
      },
    }
  );

  // 6. Seed Customers
  const customerPassHash = await bcrypt.hash('Client@2026!', 10);
  const customerDocs = await User.insertMany([
    {
      name: 'Julian Mercer',
      email: 'julian.mercer@example.com',
      passwordHash: customerPassHash,
      role: 'customer',
      status: 'active',
      phone: '+1 (310) 555-0244',
      savedPropertyIds: [propertyDocs[0]._id, propertyDocs[2]._id],
      lastLoginAt: daysAgo(1),
    },
    {
      name: 'Camille Moreau',
      email: 'camille.moreau@example.com',
      passwordHash: customerPassHash,
      role: 'customer',
      status: 'active',
      phone: '+1 (212) 555-0831',
      savedPropertyIds: [propertyDocs[1]._id],
      lastLoginAt: daysAgo(2),
    },
    {
      name: 'Devon Kensington',
      email: 'devon.k@example.com',
      passwordHash: customerPassHash,
      role: 'customer',
      status: 'active',
      phone: '+1 (305) 555-0419',
      savedPropertyIds: [propertyDocs[4]._id],
      lastLoginAt: daysAgo(5),
    },
    {
      name: 'Nadia Al-Mansoor',
      email: 'nadia.mansoor@example.com',
      passwordHash: customerPassHash,
      role: 'customer',
      status: 'active',
      phone: '+44 20 7946 0921',
      savedPropertyIds: [propertyDocs[0]._id, propertyDocs[3]._id],
      lastLoginAt: daysAgo(4),
    },
  ]);

  // 7. Seed Inquiries across recent months for genuine analytics
  await Inquiry.insertMany([
    {
      customerName: 'Julian Mercer',
      customerEmail: 'julian.mercer@example.com',
      customerPhone: '+1 (310) 555-0244',
      userId: customerDocs[0]._id,
      propertyId: propertyDocs[0]._id,
      propertyTitle: propertyDocs[0].title,
      message: 'Interested in scheduling a private architectural walkthrough and reviewing solar/megapack specs.',
      status: 'In Progress',
      internalNotes: 'Shared architectural CAD booklet; Elena arranging helicopter arrival.',
      createdAt: daysAgo(2),
    },
    {
      customerName: 'Camille Moreau',
      customerEmail: 'camille.moreau@example.com',
      customerPhone: '+1 (212) 555-0831',
      userId: customerDocs[1]._id,
      propertyId: propertyDocs[1]._id,
      propertyTitle: propertyDocs[1].title,
      message: 'Can the Tribeca penthouse close within 45 days with turnkey art lighting included?',
      status: 'New',
      internalNotes: '',
      createdAt: daysAgo(1),
    },
    {
      customerName: 'Devon Kensington',
      customerEmail: 'devon.k@example.com',
      customerPhone: '+1 (305) 555-0419',
      userId: customerDocs[2]._id,
      propertyId: propertyDocs[4]._id,
      propertyTitle: propertyDocs[4].title,
      message: 'Looking for a 6-month executive lease starting next month with 70-ft yacht berth clearance.',
      status: 'Contacted',
      internalNotes: 'Confirmed 75-ft slip beam clearance with marina master.',
      createdAt: daysAgo(19),
    },
    {
      customerName: 'Nadia Al-Mansoor',
      customerEmail: 'nadia.mansoor@example.com',
      customerPhone: '+44 20 7946 0921',
      userId: customerDocs[3]._id,
      propertyId: propertyDocs[2]._id,
      propertyTitle: propertyDocs[2].title,
      message: 'Requesting Star Island security protocol overview and private tour.',
      status: 'Completed',
      internalNotes: 'Tour completed; client reviewing offer terms.',
      createdAt: daysAgo(42),
    },
    {
      customerName: 'Arthur Pendelton',
      customerEmail: 'arthur.p@example.com',
      customerPhone: '+1 (970) 555-0118',
      propertyId: propertyDocs[5]._id,
      propertyTitle: propertyDocs[5].title,
      message: 'Please send property tax assessment and HOA disclosures for Red Mountain Ridge.',
      status: 'Completed',
      internalNotes: 'Disclosures sent via encrypted portal.',
      createdAt: daysAgo(70),
    },
  ]);

  // 8. Seed Appointments
  await Appointment.insertMany([
    {
      customerName: 'Julian Mercer',
      customerEmail: 'julian.mercer@example.com',
      customerPhone: '+1 (310) 555-0244',
      userId: customerDocs[0]._id,
      propertyId: propertyDocs[0]._id,
      propertyTitle: propertyDocs[0].title,
      agentId: elenaId,
      scheduledDate: new Date(now + 2 * 86_400_000),
      timeSlot: '11:00 AM',
      status: 'Approved',
      internalNotes: 'Gate access code issued to security desk.',
    },
    {
      customerName: 'Camille Moreau',
      customerEmail: 'camille.moreau@example.com',
      customerPhone: '+1 (212) 555-0831',
      userId: customerDocs[1]._id,
      propertyId: propertyDocs[1]._id,
      propertyTitle: propertyDocs[1].title,
      agentId: sophiaId,
      scheduledDate: new Date(now + 4 * 86_400_000),
      timeSlot: '03:30 PM',
      status: 'Pending',
      internalNotes: 'Awaiting elevator concierge slot confirmation.',
    },
    {
      customerName: 'Nadia Al-Mansoor',
      customerEmail: 'nadia.mansoor@example.com',
      customerPhone: '+44 20 7946 0921',
      userId: customerDocs[3]._id,
      propertyId: propertyDocs[2]._id,
      propertyTitle: propertyDocs[2].title,
      agentId: marcusId,
      scheduledDate: new Date(now + 6 * 86_400_000),
      timeSlot: '01:00 PM',
      status: 'Rescheduled',
      internalNotes: 'Moved from Thursday to Saturday afternoon per client flight.',
    },
  ]);

  // 9. Seed Reviews
  await Review.insertMany([
    {
      authorName: 'Julian Mercer',
      authorEmail: 'julian.mercer@example.com',
      authorLocation: 'Malibu, CA',
      userId: customerDocs[0]._id,
      propertyId: propertyDocs[0]._id,
      propertyTitle: propertyDocs[0].title,
      rating: 5,
      comment:
        'Unmatched discretion and architectural expertise. Elena orchestrated our private Malibu acquisition seamlessly from initial viewing to closing.',
      status: 'approved',
      featured: true,
    },
    {
      authorName: 'Nadia Al-Mansoor',
      authorEmail: 'nadia.mansoor@example.com',
      authorLocation: 'London & Miami',
      userId: customerDocs[3]._id,
      propertyId: propertyDocs[2]._id,
      propertyTitle: propertyDocs[2].title,
      rating: 5,
      comment:
        'Every residence presented by ELITE ESTATES feels museum-grade. Marcus knew every engineering detail of the Star Island dockage.',
      status: 'approved',
      featured: true,
    },
    {
      authorName: 'Camille Moreau',
      authorEmail: 'camille.moreau@example.com',
      authorLocation: 'Tribeca, NY',
      userId: customerDocs[1]._id,
      propertyId: propertyDocs[1]._id,
      propertyTitle: propertyDocs[1].title,
      rating: 5,
      comment:
        'A genuinely bespoke brokerage experience with rapid concierge follow-through and zero friction.',
      status: 'pending',
      featured: false,
    },
  ]);

  // 10. Seed Media Library with existing public/images assets
  const localImages = [
    'villa-azure.jpg',
    'penthouse-celeste.jpg',
    'estate-sovereign.jpg',
    'pavilion-horizon.jpg',
    'waterfront-cove.jpg',
    'interior-atrium.jpg',
    'interior-suite.jpg',
    'agent-elena.jpg',
    'agent-marcus.jpg',
    'agent-sophia.jpg',
  ];

  await MediaAsset.insertMany(
    localImages.map((file) => ({
      filename: file,
      url: `/images/${file}`,
      storageProvider: 'local',
      mediaType: 'image',
      folder: file.startsWith('agent-') ? 'agents' : 'properties',
      mimeType: 'image/jpeg',
      sizeBytes: 750_000,
      uploadedBy: adminUser?._id,
    }))
  );

  // 11. Initial ActivityLog
  await ActivityLog.insertMany([
    {
      actorId: adminUser?._id,
      actorEmail: adminUser?.email || 'admin@eliteestates.com',
      actorName: adminUser?.name || 'Alexander Vance',
      action: 'SYSTEM_SEEDED',
      entityType: 'System',
      entityId: 'init',
      summary: 'Initialized ELITE ESTATES MongoDB collections and luxury portfolio catalog.',
      ipAddress: 'system',
    },
    {
      actorId: adminUser?._id,
      actorEmail: adminUser?.email || 'admin@eliteestates.com',
      actorName: adminUser?.name || 'Alexander Vance',
      action: 'PROPERTY_PUBLISHED',
      entityType: 'Property',
      entityId: String(propertyDocs[0]._id),
      summary: `Published featured residence "${propertyDocs[0].title}"`,
      ipAddress: 'system',
    },
  ]);
}

export async function ensureSeedData(): Promise<void> {
  if (globalThis._eliteSeedDone) return;
  if (!globalThis._eliteSeedPromise) {
    globalThis._eliteSeedPromise = runSeed()
      .then(() => {
        globalThis._eliteSeedDone = true;
      })
      .finally(() => {
        globalThis._eliteSeedPromise = null;
      });
  }
  await globalThis._eliteSeedPromise;
}
