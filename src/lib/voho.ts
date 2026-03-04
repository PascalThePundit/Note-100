/**
 * Voho AI Integration Module
 *
 * This module handles all interactions with the Voho AI system, including:
 * - Natural language processing for student queries
 * - Study material analysis and recommendations
 * - Automated tutoring and explanations
 * - Learning pattern analysis
 */

import OpenAI from 'openai'
import { NextResponse } from 'next/server'
import { OPENAI_API_KEY, VOHO_MODEL } from '@/lib/config'
import prisma from '@/lib/prisma'
import { AIError, AIErrorType } from '@/types/errors'

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
})

/**
 * Generate a response from Voho AI
 * @param prompt User prompt
 * @param userId User ID
 * @returns NextResponse with AI response
 */
export async function generateVohoResponse(prompt: string, userId: string): Promise<NextResponse> {
  try {
    // Check user subscription and credits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionType: true,
        aiCredits: true,
        role: true
      }
    })

    if (!user) {
      throw new AIError('User not found', AIErrorType.GENERAL)
    }

    // Check if user has access to AI features
    const hasAccess = user.subscriptionType === 'PRIME' ||
                     user.role === 'DEVELOPER' ||
                     user.aiCredits > 0

    if (!hasAccess) {
      throw new AIError('AI features require a Prime subscription', AIErrorType.SUBSCRIPTION_REQUIRED)
    }

    // Check rate limiting (basic implementation)
    const recentUsage = await prisma.aIUsage.count({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 60 * 1000) // Last minute
        }
      }
    })

    if (recentUsage >= 10) { // 10 requests per minute limit
      throw new AIError('Rate limit exceeded. Please wait before making another request.', AIErrorType.RATE_LIMIT)
    }

    // Get user context (learning profile, recent activity)
    const learningProfile = await prisma.learningProfile.findUnique({
      where: { userId },
      select: {
        weakSubjects: true,
        strongSubjects: true,
        suggestedTopics: true
      }
    })

    // Build context for AI
    let systemPrompt = `You are Voho, an AI study assistant for Note100, a learning platform. Help students with their academic queries, explain concepts, and provide study guidance.

Key guidelines:
- Be helpful, encouraging, and patient
- Explain concepts clearly with examples when appropriate
- Suggest study strategies and resources
- Stay focused on academic topics
- Be concise but comprehensive`

    if (learningProfile) {
      systemPrompt += `

User's learning profile:
- Strong subjects: ${learningProfile.strongSubjects.join(', ') || 'None specified'}
- Weak subjects: ${learningProfile.weakSubjects.join(', ') || 'None specified'}
- Suggested topics: ${learningProfile.suggestedTopics.join(', ') || 'None specified'}

Tailor your responses to help improve their weak areas and build on their strengths.`
    }

    // Generate AI response
    const completion = await openai.chat.completions.create({
      model: VOHO_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    })

    const aiResponse = completion.choices[0]?.message?.content

    if (!aiResponse) {
      throw new AIError('Failed to generate response', AIErrorType.INVALID_RESPONSE)
    }

    // Log AI usage
    await prisma.aIUsage.create({
      data: {
        userId,
        taskType: 'chat',
        creditsUsed: 1,
        prompt,
        response: aiResponse,
        model: VOHO_MODEL || 'gpt-4o-mini'
      }
    })

    // Deduct credits if not premium
    if (user.subscriptionType !== 'PRIME' && user.role !== 'DEVELOPER') {
      await prisma.user.update({
        where: { id: userId },
        data: { aiCredits: { decrement: 1 } }
      })
    }

    return NextResponse.json({
      success: true,
      message: aiResponse
    })

  } catch (error) {
    if (error instanceof AIError) {
      throw error
    }

    console.error('Voho AI error:', error)
    throw new AIError('Failed to process your request', AIErrorType.GENERAL)
  }
}

export class VohoAI {
  // Additional AI methods can be added here
}

export default new VohoAI()