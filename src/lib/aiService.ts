import { prisma } from '@/lib/prisma';

// Placeholder provider functions
async function callOpenAI(prompt: string) { return `OpenAI: ${prompt}`; }
async function callClaude(prompt: string) { return `Claude: ${prompt}`; }
async function callGemini(prompt: string) { return `Gemini: ${prompt}`; }

export async function askVoho({ prompt, userId }: { prompt: string, userId: string }) {
  const config = await prisma.aIConfig.findFirst({ where: { active: true } });
  const model = config?.model || 'gpt-4';
  let response;
  switch (model) {
    case 'gpt-4':
      response = await callOpenAI(prompt);
      break;
    case 'claude-3':
      response = await callClaude(prompt);
      break;
    case 'gemini-1.5':
      response = await callGemini(prompt);
      break;
    default:
      response = 'Voho is currently unavailable. Try again later.';
  }
  await prisma.aIInteraction.create({ data: { userId, prompt, response, model } });
  return response;
}
