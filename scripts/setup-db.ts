#!/usr/bin/env tsx

import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';

async function setupDatabase() {
  console.log('🚀 Starting Note100 Database Setup...\n');

  // Check if .env exists
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) {
    console.error('❌ .env file not found. Please create it with DATABASE_URL.');
    process.exit(1);
  }

  try {
    // Generate Prisma client
    console.log('📦 Generating Prisma client...');
    execSync('npm run db:generate', { stdio: 'inherit' });

    // Create and run initial migration
    console.log('🗃️  Creating initial migration...');
    execSync('npm run db:migrate -- --name init', { stdio: 'inherit' });

    // Seed the database
    console.log('🌱 Seeding database with initial data...');
    execSync('npm run db:seed', { stdio: 'inherit' });

    console.log('\n✅ Database setup completed successfully!');
    console.log('💡 You can now run:');
    console.log('   - npm run db:studio (to open Prisma Studio)');
    console.log('   - npm run dev (to start the application)');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  }
}

setupDatabase();