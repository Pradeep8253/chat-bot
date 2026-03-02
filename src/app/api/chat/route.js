import { NextResponse } from 'next/server';
import { chat } from '@/lib/gemini';

export async function POST(req) {
  try {
    const { messages, sessionData } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages' }, { status: 400 });
    }

    const response = await chat(messages, sessionData || {});

    // Parse special commands
    let showReviews = false;
    let leadCaptured = null;
    let cleanResponse = response;

    if (response.includes('[SHOW_REVIEWS]')) {
      showReviews = true;
      cleanResponse = response.replace('[SHOW_REVIEWS]', '').trim();
    }

    const leadMatch = response.match(/\[LEAD_CAPTURED:([^\]]+)\]/);
    if (leadMatch) {
      const parts = leadMatch[1].split('|');
      leadCaptured = {
        name: parts[0],
        email: parts[1],
        phone: parts[2],
        requirement: parts[3],
      };
      cleanResponse = response.replace(leadMatch[0], '').trim();
    }

    return NextResponse.json({
      message: cleanResponse,
      showReviews,
      leadCaptured,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message', details: error.message },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 });
}
