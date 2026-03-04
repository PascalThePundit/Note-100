import { voho } from '@/services/aiService';

export async function analyzePastQuestion(content: string): Promise<string> {
  const prompt = `Analyze the following past question text:
1. Identify recurring topics or keywords.
2. Suggest which topics are most likely to appear again.
3. Summarize key trends from past sessions.

Text:
${content}
`;
  const response = await voho.generate({ prompt });
  return response.text;
}
