/**
 * Authentication Hook
 * 
 * Custom hook for managing authentication state and user sessions
 */

import { useState, useEffect } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'

export function useAuth() {
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status !== 'loading') {
      setLoading(false)
    }
  }, [status])

  return {
    user: session?.user,
    loading,
    signIn,
    signOut,
    isAuthenticated: !!session
  }
}