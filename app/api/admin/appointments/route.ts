import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { Appointment } from '@/models/Appointment';
import { Agent } from '@/models/Agent';

export async function GET(request: Request) {
  const authResult = await requireAdminApi(request);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const status = (searchParams.get('status') || '').trim();
  const q = (searchParams.get('q') || '').trim();

  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.status = status;
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { customerName: regex },
      { customerEmail: regex },
      { propertyTitle: regex },
    ];
  }

  const [appointments, agents] = await Promise.all([
    Appointment.find(filter).sort({ scheduledDate: 1 }).lean(),
    Agent.find().select('name email phone photo').lean(),
  ]);

  const agentMap = new Map(agents.map((a) => [String(a._id), a]));

  return NextResponse.json({
    appointments: appointments.map((a) => {
      const ag = a.agentId ? agentMap.get(String(a.agentId)) : undefined;
      return {
        id: String(a._id),
        customerName: a.customerName,
        customerEmail: a.customerEmail,
        customerPhone: a.customerPhone,
        propertyId: a.propertyId ? String(a.propertyId) : '',
        propertyTitle: a.propertyTitle,
        agentId: a.agentId ? String(a.agentId) : '',
        agentName: ag?.name || 'Unassigned',
        scheduledDate: a.scheduledDate,
        timeSlot: a.timeSlot,
        status: a.status,
        internalNotes: a.internalNotes || '',
        createdAt: a.createdAt,
      };
    }),
    agents: agents.map((a) => ({
      id: String(a._id),
      name: a.name,
    })),
  });
}
