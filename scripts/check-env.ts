#!/usr/bin/env tsx

// Environment variables validation script
// Run with: npx tsx scripts/check-env.ts

const requiredVars = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'JWT_SECRET',
  'OPENAI_API_KEY',
  'PAYSTACK_SECRET_KEY',
  'PAYSTACK_PUBLIC_KEY',
  'FRONTEND_URL'
]

const optionalVars = [
  'NODE_ENV',
  'TOKEN_EXPIRY',
  'NEXT_PUBLIC_SOCKET_URL',
  'VOHO_MODEL'
]

console.log('🔍 Checking environment variables...\n')

let allValid = true

console.log('Required variables:')
requiredVars.forEach(varName => {
  const value = process.env[varName]
  if (!value) {
    console.log(`❌ ${varName}: MISSING`)
    allValid = false
  } else {
    console.log(`✅ ${varName}: SET`)
  }
})

console.log('\nOptional variables:')
optionalVars.forEach(varName => {
  const value = process.env[varName]
  if (!value) {
    console.log(`⚠️  ${varName}: NOT SET (using default)`)
  } else {
    console.log(`✅ ${varName}: SET`)
  }
})

if (allValid) {
  console.log('\n🎉 All required environment variables are configured!')
} else {
  console.log('\n❌ Some required environment variables are missing.')
  console.log('Please check your .env.local file and ensure all required variables are set.')
  process.exit(1)
}