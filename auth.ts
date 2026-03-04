import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { comparePassword } from "@/lib/helpers/authUtils"
import prisma from "@/lib/prisma"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        deviceId: { label: "Device ID", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password || !credentials?.deviceId) {
          return null
        }

        try {
          // Find user by email
          const user = await prisma.user.findUnique({
            where: { email: credentials.email as string }
          })

          if (!user) {
            return null
          }

          // Verify password
          const isValidPassword = await comparePassword(credentials.password as string, user.password)
          if (!isValidPassword) {
            return null
          }

          // Device lock logic
          const privilegedRoles = ["ADMIN", "COURSEREP", "FACULTYHEAD", "DEVELOPER"]

          // If no device linked yet
          if (!user.deviceId) {
            await prisma.user.update({
              where: { id: user.id },
              data: { deviceId: credentials.deviceId as string, deviceLocked: true },
            })
          } else if (user.deviceId !== credentials.deviceId && !privilegedRoles.includes(user.role)) {
            // Different device detected for non-privileged user
            return null
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            department: user.department,
            faculty: user.faculty,
            subscriptionType: user.subscriptionType,
            aiCredits: user.aiCredits
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.department = user.department
        token.faculty = user.faculty
        token.subscriptionType = user.subscriptionType
        token.aiCredits = user.aiCredits
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
        session.user.department = token.department as string
        session.user.faculty = token.faculty as string
        session.user.subscriptionType = token.subscriptionType as string
        session.user.aiCredits = token.aiCredits as number
      }
      return session
    }
  },
  pages: {
    signIn: "/onboarding/login",
    error: "/onboarding/login"
  }
})