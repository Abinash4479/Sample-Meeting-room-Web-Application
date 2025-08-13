import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main(){
  // Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@company.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
      department: 'IT'
    }
  });
  const alice = await prisma.user.upsert({
    where: { email: 'alice@company.com' },
    update: {},
    create: {
      name: 'Alice',
      email: 'alice@company.com',
      password: await bcrypt.hash('alice123', 10),
      role: 'USER',
      department: 'Engineering'
    }
  });
  const bob = await prisma.user.upsert({
    where: { email: 'bob@company.com' },
    update: {},
    create: {
      name: 'Bob',
      email: 'bob@company.com',
      password: await bcrypt.hash('bob123', 10),
      role: 'USER',
      department: 'Sales'
    }
  });

  // Rooms
  const roomsData = [
    { name:'Orion', location:'Block A - 2nd Floor', capacity:6, amenities:'["TV","Whiteboard"]', imageUrl:'https://picsum.photos/seed/orion/640/360' },
    { name:'Vega', location:'Block B - 1st Floor', capacity:12, amenities:'["Projector","Conference Phone"]', imageUrl:'https://picsum.photos/seed/vega/640/360' },
    { name:'Sirius', location:'HQ - 5th Floor', capacity:20, amenities:'["Projector","Whiteboard","TV"]', imageUrl:'https://picsum.photos/seed/sirius/640/360' },
  ];
  for (const r of roomsData) {
    await prisma.room.create({ data: r });
  }

  // Bookings & logs
  const now = new Date();
  const oneHour = 60*60*1000;
  const booking1 = await prisma.booking.create({
    data: {
      userId: alice.id,
      roomId: BigInt(1),
      title: 'Sprint Planning',
      description: 'Sprint 34 planning session',
      startTime: new Date(now.getTime() + oneHour),
      endTime: new Date(now.getTime() + 2*oneHour),
      status: 'BOOKED'
    }
  });
  await prisma.analyticsLog.create({
    data: { eventType:'BOOKING_CREATED', details: `Booking ${booking1.id} by user ${alice.id}` }
  });

  const booking2 = await prisma.booking.create({
    data: {
      userId: bob.id,
      roomId: BigInt(2),
      title: 'Client Call',
      description: 'Quarterly review with ACME',
      startTime: new Date(now.getTime() + 3*oneHour),
      endTime: new Date(now.getTime() + 4*oneHour),
      status: 'BOOKED'
    }
  });
  await prisma.analyticsLog.create({
    data: { eventType:'BOOKING_CREATED', details: `Booking ${booking2.id} by user ${bob.id}` }
  });

  console.log('Seeded users, rooms, bookings.');
}

main().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
