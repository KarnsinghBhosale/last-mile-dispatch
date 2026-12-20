import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Start seeding database...');

  // 2. Create Zones
  const northZone = await prisma.zone.upsert({
    where: { name: 'North Zone' },
    update: {},
    create: {
      name: 'North Zone',
      pincodes: ['110001', '110002', '110003', '110004'],
    },
  });

  const southZone = await prisma.zone.upsert({
    where: { name: 'South Zone' },
    update: {},
    create: {
      name: 'South Zone',
      pincodes: ['560001', '560002', '560003', '560004'],
    },
  });

  const westZone = await prisma.zone.upsert({
    where: { name: 'West Zone' },
    update: {},
    create: {
      name: 'West Zone',
      pincodes: ['400001', '400002', '400003', '400004'],
    },
  });

  const eastZone = await prisma.zone.upsert({
    where: { name: 'East Zone' },
    update: {},
    create: {
      name: 'East Zone',
      pincodes: ['700001', '700002', '700003', '700004'],
    },
  });

  console.log('🗺️ Zones ready.');

  // 3. Create Rate Cards
  await prisma.rateCard.upsert({
    where: { orderType: 'B2B' },
    update: {},
    create: {
      orderType: 'B2B',
      baseWeight: 5.0, // kg
      baseRate: 150.0, // base price
      additionalWeightRate: 20.0, // per kg extra
      interZoneMultiplier: 1.5,
      codSurcharge: 45.0,
    },
  });

  await prisma.rateCard.upsert({
    where: { orderType: 'B2C' },
    update: {},
    create: {
      orderType: 'B2C',
      baseWeight: 2.0, // kg
      baseRate: 60.0, // base price
      additionalWeightRate: 12.0, // per kg extra
      interZoneMultiplier: 1.3,
      codSurcharge: 15.0,
    },
  });

  console.log('💳 Rate cards ready.');

  // 4. Create Users (Admin, Customers, Agents)
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  const hashedCustomerPassword = await bcrypt.hash('customer123', 10);
  const hashedAgentPassword = await bcrypt.hash('agent123', 10);

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@lastmile.com' },
    update: {},
    create: {
      email: 'admin@lastmile.com',
      name: 'Admin Logistics',
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });

  // Customers
  const customer1 = await prisma.user.upsert({
    where: { email: 'customer1@lastmile.com' },
    update: {},
    create: {
      email: 'customer1@lastmile.com',
      name: 'B2C Retailer Inc',
      password: hashedCustomerPassword,
      role: 'CUSTOMER',
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: 'customer2@lastmile.com' },
    update: {},
    create: {
      email: 'customer2@lastmile.com',
      name: 'B2B Wholesale Dist',
      password: hashedCustomerPassword,
      role: 'CUSTOMER',
    },
  });

  // Agents
  // Mumbai West Agent
  await prisma.user.upsert({
    where: { email: 'agent.west@lastmile.com' },
    update: {},
    create: {
      email: 'agent.west@lastmile.com',
      name: 'Ramesh Kumar (West)',
      password: hashedAgentPassword,
      role: 'AGENT',
      agentStatus: 'AVAILABLE',
      currentZoneId: westZone.id,
      latitude: 19.0176, // Near South Mumbai
      longitude: 72.8561,
    },
  });

  // Bangalore South Agent
  await prisma.user.upsert({
    where: { email: 'agent.south@lastmile.com' },
    update: {},
    create: {
      email: 'agent.south@lastmile.com',
      name: 'Suresh Gowda (South)',
      password: hashedAgentPassword,
      role: 'AGENT',
      agentStatus: 'AVAILABLE',
      currentZoneId: southZone.id,
      latitude: 12.9716, // Bangalore center
      longitude: 77.5946,
    },
  });

  // Delhi North Agent
  await prisma.user.upsert({
    where: { email: 'agent.north@lastmile.com' },
    update: {},
    create: {
      email: 'agent.north@lastmile.com',
      name: 'Amit Sharma (North)',
      password: hashedAgentPassword,
      role: 'AGENT',
      agentStatus: 'AVAILABLE',
      currentZoneId: northZone.id,
      latitude: 28.6139, // Delhi center
      longitude: 77.2090,
    },
  });

  // Kolkata East Agent
  await prisma.user.upsert({
    where: { email: 'agent.east@lastmile.com' },
    update: {},
    create: {
      email: 'agent.east@lastmile.com',
      name: 'Joy Sen (East)',
      password: hashedAgentPassword,
      role: 'AGENT',
      agentStatus: 'AVAILABLE',
      currentZoneId: eastZone.id,
      latitude: 22.5726, // Kolkata center
      longitude: 88.3639,
    },
  });

  console.log('👤 Mock users ready successfully.');
  console.log('🌱 Database seeding completed.');
}

main()
  .catch((e) => {
    console.error('Seed failed. Check database access, indexes and replica set.');
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
