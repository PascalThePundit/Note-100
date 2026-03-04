
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const users = [
    {
      name: 'Developer',
      email: 'chukwupascal20+admin@gmail.com',
      password: 'admin',
      role: 'DEVELOPER',
    },
    {
      name: 'Faculty Head',
      email: 'chukwupascal20+faculty@gmail.com',
      password: 'facultyhead',
      role: 'FACULTYHEAD',
    },
    {
      name: 'Course Rep',
      email: 'chukwupascal20+rep@gmail.com',
      password: 'courserep',
      role: 'COURSEREP',
    },
    {
      name: 'Student User',
      email: 'chukwupascal20+user@gmail.com',
      password: 'users',
      role: 'STUDENT',
    },
  ];

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        name: user.name,
        email: user.email,
        password: hashedPassword,
         role: user.role,
  // isVerified: true, // Removed, not in User model
        faculty: 'Science',
        department: 'Computer Science',
      },
    });
  }

  console.log('✅ Dummy users seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
