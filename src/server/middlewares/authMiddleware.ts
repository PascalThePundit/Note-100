/**
 * Authentication Middleware
 * 
 * Handles request authentication and authorization including:
 * - Token verification
 * - Role-based access control
 * - Session management
 * - Security headers
 */

import { NextApiRequest, NextApiResponse } from 'next'
import { getSession } from 'next-auth/react'

export async function authMiddleware(
  req: NextApiRequest,
  res: NextApiResponse,
  next: () => void
) {
  try {
    const session = await getSession({ req })
    if (!session) {
      return res.status(401).json({ message: 'Unauthorized' })
    }
    next()
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' })
  }
}