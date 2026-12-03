import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { User } from '@/models/User';
import { Property } from '@/models/Property';
import { Inquiry } from '@/models/Inquiry';
import { Appointment } from '@/models/Appointment';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const status = (searchParams.get('status') || '').trim();

  const filter: Record<string, unknown> = { role: 'customer' };
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  const [customers, properties, inquiries, appointments] = await Promise.all([
    User.find(filter)
      .select('-passwordHash -loginHistory')
      .sort({ createdAt: -1 })
      .lean(),
    Property.find().select('title slug priceDisplay featuredImage').lean(),
    Inquiry.find().select('customerEmail userId propertyTitle status createdAt').lean(),
    Appointment.find()
      .select('customerEmail userId propertyTitle scheduledDate timeSlot status')
      .lean(),
  ]);

  const propMap = new Map(properties.map((p) => [String(p._id), p]));

  return NextResponse.json({
    customers: customers.map((c) => {
      const id = String(c._id);
      const email = c.email.toLowerCase();

      const savedProperties = (c.savedPropertyIds || [])
        .map((pid) => propMap.get(String(pid)))
        .filter(Boolean)
        .map((p) => ({
          id: String(p!._id),
          title: p!.title,
          priceDisplay: p!.priceDisplay,
          featuredImage: p!.featuredImage,
        }));

      const customerInquiries = inquiries
        .filter((i) => String(i.userId) === id || i.customerEmail.toLowerCase() === email)
        .map((i) => ({
          id: String(i._id),
          propertyTitle: i.propertyTitle,
          status: i.status,
          createdAt: i.createdAt,
        }));

      const customerAppointments = appointments
        .filter((a) => String(a.userId) === id || a.customerEmail.toLowerCase() === email)
        .map((a) => ({
          id: String(a._id),
          propertyTitle: a.propertyTitle,
          scheduledDate: a.scheduledDate,
          timeSlot: a.timeSlot,
          status: a.status,
        }));

      return {
        id,
        name: c.name,
        email: c.email,
        phone: c.phone || '',
        avatar: c.avatar || '/images/agent-elena.jpg',
        status: c.status,
        lastLoginAt: c.lastLoginAt,
        createdAt: c.createdAt,
        savedProperties,
        inquiries: customerInquiries,
        appointments: customerAppointments,
      };
    }),
  });
}
