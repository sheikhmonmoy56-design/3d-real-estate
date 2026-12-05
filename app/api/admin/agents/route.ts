import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdminApi } from '@/lib/admin-auth';
import { Agent } from '@/models/Agent';
import { Property } from '@/models/Property';
import { Appointment } from '@/models/Appointment';
import { agentSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/audit';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const [agents, properties, appointments] = await Promise.all([
    Agent.find().sort({ createdAt: -1 }).lean(),
    Property.find().select('agentId views status price').lean(),
    Appointment.find().select('agentId status').lean(),
  ]);

  return NextResponse.json({
    agents: agents.map((a) => {
      const id = String(a._id);
      const assignedProps = properties.filter((p) => String(p.agentId) === id);
      const totalViews = assignedProps.reduce((sum, p) => sum + (p.views || 0), 0);
      const soldCount = assignedProps.filter((p) => p.status === 'sold').length;
      const tourCount = appointments.filter((ap) => String(ap.agentId) === id).length;

      return {
        id,
        name: a.name,
        email: a.email,
        phone: a.phone,
        title: a.title,
        photo: a.photo,
        biography: a.biography,
        experienceYears: a.experienceYears,
        specialization: a.specialization,
        socialLinks: a.socialLinks || {},
        status: a.status,
        performance: {
          assignedListings: assignedProps.length,
          totalViews,
          soldCount,
          tourCount,
        },
        createdAt: a.createdAt,
      };
    }),
  });
}

export async function POST(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  try {
    const raw = await request.json();
    const parsed = agentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const duplicate = await Agent.exists({ email: d.email.toLowerCase() });
    if (duplicate) {
      return NextResponse.json(
        { error: `An agent with email "${d.email}" already exists.` },
        { status: 409 }
      );
    }

    const created = await Agent.create({
      name: d.name,
      email: d.email.toLowerCase(),
      phone: d.phone,
      title: d.title,
      photo: d.photo || '/images/agent-elena.jpg',
      biography: d.biography,
      experienceYears: d.experienceYears,
      specialization: d.specialization,
      socialLinks: {
        linkedin: d.linkedin,
        instagram: d.instagram,
        twitter: d.twitter,
        website: d.website,
      },
      status: d.status,
    });

    await logAdminActivity({
      actorId: authResult.admin._id,
      actorEmail: authResult.admin.email,
      actorName: authResult.admin.name,
      action: 'AGENT_CREATED',
      entityType: 'Agent',
      entityId: String(created._id),
      summary: `Added agent "${created.name}"`,
      ipAddress: authResult.ip,
    });

    revalidateTag('storefront', { expire: 0 });
    revalidatePath('/');
    return NextResponse.json({ id: String(created._id) }, { status: 201 });
  } catch (err) {
    console.error('Agent POST error:', err);
    return NextResponse.json({ error: 'Unable to create agent' }, { status: 500 });
  }
}
