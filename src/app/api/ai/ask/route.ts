import { NextResponse } from 'next/server';
import { askVoho } from '@/services/aiService';

export async function POST(req: Request) {
  const { prompt, userId } = await req.json();
  const reply = await askVoho({ prompt, userId });
  return NextResponse.json({ reply });
}
