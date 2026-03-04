import OpenAI from 'openai';
import prisma from '@/lib/prisma';
import { AIError, AIErrorType } from '@/types/errors';
import { OPENAI_API_KEY } from '@/lib/config';

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

export interface PredictionResult {
  predictedTopic: string;
  confidence: number;
  explanation: string;
}

export async function analyzePastQuestions(courseCode: string): Promise<PredictionResult[]> {
  try {
    // Fetch all past questions for the course
    const pastQuestions = await prisma.pastQuestion.findMany({
      where: { courseCode },
      orderBy: { year: 'desc' },
    });

    if (pastQuestions.length === 0) {
      throw new AIError(
        'No past questions found for this course',
        AIErrorType.NO_DATA
      );
    }

    // Format questions for analysis
    const formattedQuestions = pastQuestions
      .map(q => `Year ${q.year}: ${q.question}`)
      .join('\n\n');

    // Create the AI analysis prompt
    const prompt = `Analyze these past exam questions for ${courseCode} and identify patterns, frequently tested topics, and predict likely future exam topics. Format your response as a JSON array with objects containing:
    1. predictedTopic (string): The topic likely to appear
    2. confidence (number between 0-1): How confident you are in this prediction
    3. explanation (string): Brief reasoning for this prediction

    Past Questions:
    ${formattedQuestions}`;

    // Get AI analysis
    const response = await openai.chat.completions.create({
      model: 'gpt-4-0125-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert exam pattern analyzer. Analyze exam questions and predict future topics based on patterns, frequency, and academic trends. Provide structured JSON output only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    // Parse the AI response
    const predictions = JSON.parse(response.choices[0].message.content || '{}');

    if (!Array.isArray(predictions.predictions)) {
      throw new AIError(
        'Invalid analysis format received',
        AIErrorType.INVALID_RESPONSE
      );
    }

    // Save predictions to database
    for (const prediction of predictions.predictions) {
      await prisma.questionPrediction.create({
        data: {
          courseCode,
          predictedTopic: prediction.predictedTopic,
          confidence: prediction.confidence,
          explanation: prediction.explanation,
          pastQuestion: { connect: { id: pastQuestions[0].id } }
        },
      });
    }

    return predictions.predictions;
  } catch (error) {
    if (error instanceof AIError) throw error;
    throw new AIError(
      'Failed to analyze past questions',
      AIErrorType.GENERAL
    );
  }
}

// Cache the analysis results for performance
const analysisCache = new Map<string, { predictions: PredictionResult[]; timestamp: number }>();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export async function getCachedAnalysis(courseCode: string): Promise<PredictionResult[]> {
  const cached = analysisCache.get(courseCode);
  const now = Date.now();

  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.predictions;
  }

  const predictions = await analyzePastQuestions(courseCode);
  analysisCache.set(courseCode, { predictions, timestamp: now });
  return predictions;
}