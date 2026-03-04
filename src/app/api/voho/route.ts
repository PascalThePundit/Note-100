import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import prisma from '@/lib/prisma';
import { OPENAI_API_KEY, VOHO_MODEL } from '@/lib/config';

const model = VOHO_MODEL;
const client = new OpenAI({ apiKey: OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  const { query, mode, userId, course } = await req.json();

  if (mode === 'analyze') {
    // Fetch past questions for course
    const questions = await prisma.pastQuestion.findMany({ where: { course } });
    const prompt = `Analyze the following past questions and identify 3–5 topics that appear most frequently or are most likely to appear in upcoming exams.\n\n${questions.map(q => q.content).join('\n')}`;
    const response = await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: prompt }],
    });
    return NextResponse.json({ reply: response.choices[0].message.content });
  }

  // Chat mode
  const response = await client.chat.completions.create({
    model,
    messages: [{ role: 'user', content: query }],
  });

  // Save chat
  await prisma.vohoChat.create({
    data: {
      userId,
      query,
      response: response.choices[0].message.content,
    },
  });

  return NextResponse.json({ reply: response.choices[0].message.content });
}