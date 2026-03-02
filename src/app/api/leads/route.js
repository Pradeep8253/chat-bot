import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Lead } from '@/lib/models/Lead';
import { sendLeadNotification, sendLeadConfirmation } from '@/lib/mailer';

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();
    const { name, email, phone, requirement, sessionId, source } = body;

    if (!name || !email || !phone || !requirement || !sessionId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check for duplicate lead in last 24h
    const existing = await Lead.findOne({
      email,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (existing) {
      return NextResponse.json({ success: true, message: 'Lead already recorded', duplicate: true });
    }

    // Save lead
    const lead = await Lead.create({
      name,
      email,
      phone,
      requirement,
      sessionId,
      source: source || 'chatbot',
    });

    // Send emails (non-blocking)
    Promise.all([
      sendLeadNotification({ name, email, phone, requirement, source: source || 'chatbot' }),
      sendLeadConfirmation({ name, email, requirement }),
    ]).catch(err => console.error('Email error:', err));

    return NextResponse.json({ success: true, leadId: lead._id });
  } catch (error) {
    console.error('Lead API error:', error);
    return NextResponse.json({ error: 'Failed to save lead' }, { status: 500 });
  }
}

export async function GET(req) {
  // Protected endpoint - add auth middleware in production
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const leads = await Lead.find().sort({ createdAt: -1 }).limit(100);
    return NextResponse.json({ leads });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 });
}
