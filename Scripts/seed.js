const { PrismaClient } = require('@prisma/client');
const bcryptjs = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  try {
    // Clear existing data (in correct order - respecting foreign keys)
    await prisma.activityLog.deleteMany();
    await prisma.application.deleteMany();
    await prisma.user.deleteMany();
    await prisma.route.deleteMany();

    console.log('🗑️  Cleared existing data');

    // Create routes and capture their IDs
    const route1 = await prisma.route.create({
      data: {
        routeNumber: 'Route 1',
        source: 'Nagpur City',
        destination: 'BIT Campus',
        distance: 15.5,
        fare: 50
      }
    });

    const route2 = await prisma.route.create({
      data: {
        routeNumber: 'Route 2',
        source: 'Wardha',
        destination: 'BIT Campus',
        distance: 35,
        fare: 100
      }
    });

    const route3 = await prisma.route.create({
      data: {
        routeNumber: 'Route 3',
        source: 'Ramtek',
        destination: 'BIT Campus',
        distance: 45,
        fare: 120
      }
    });

    const route4 = await prisma.route.create({
      data: {
        routeNumber: 'Route 4',
        source: 'Hinganghat',
        destination: 'BIT Campus',
        distance: 60,
        fare: 150
      }
    });

    const route5 = await prisma.route.create({
      data: {
        routeNumber: 'Route 5',
        source: 'Umred',
        destination: 'BIT Campus',
        distance: 25,
        fare: 80
      }
    });

    console.log(`✅ Created 5 routes with IDs: ${route1.id}, ${route2.id}, ${route3.id}, ${route4.id}, ${route5.id}`);

    // Create admin user
    const hashedPassword = await bcryptjs.hash('admin123', 10);
    
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@bit.edu',
        password: hashedPassword,
        role: 'admin'
      }
    });

    console.log(`✅ Created admin user: ${adminUser.username}`);

    // Create sample applications with correct route IDs
    const today = new Date();
    
    // App 1 - Pending
    const app1Start = new Date(today);
    const app1End = new Date(today);
    app1End.setMonth(app1End.getMonth() + 6);

    const app1 = await prisma.application.create({
      data: {
        applicationId: 'BIT10001',
        fullName: 'Rahul Sharma',
        collegeId: 'BIT2023CS01',
        mobileNumber: '9876543210',
        email: 'rahul@bit.edu',
        source: 'Nagpur',
        destination: 'BIT Campus',
        routeNumber: 'Route 4',
        duration: '6 Months',
        startDate: app1Start,
        endDate: app1End,
        status: 'Pending',
        routeId: route4.id
      }
    });

    console.log(`✅ Created application: ${app1.applicationId} (Pending)`);

    // App 2 - Approved
    const app2Start = new Date(today);
    app2Start.setDate(app2Start.getDate() - 1);
    const app2End = new Date(app2Start);
    app2End.setFullYear(app2End.getFullYear() + 1);
    const app2ApprovedDate = app2Start.toISOString().split('T')[0];
    const app2ValidTill = app2End.toISOString().split('T')[0];

    const app2 = await prisma.application.create({
      data: {
        applicationId: 'BIT10002',
        fullName: 'Priya Patel',
        collegeId: 'BIT2022ME15',
        mobileNumber: '9876543211',
        email: 'priya@bit.edu',
        source: 'Wardha',
        destination: 'BIT Campus',
        routeNumber: 'Route 2',
        duration: '1 Year',
        startDate: app2Start,
        endDate: app2End,
        status: 'Approved',
        approvedDate: app2ApprovedDate,
        validTill: app2ValidTill,
        approvedById: adminUser.id,
        passNumber: `PASS${adminUser.id}1001`,
        routeId: route2.id
      }
    });

    console.log(`✅ Created application: ${app2.applicationId} (Approved)`);

    // App 3 - Rejected
    const app3Start = new Date(today);
    app3Start.setDate(app3Start.getDate() - 5);
    const app3End = new Date(app3Start);
    app3End.setMonth(app3End.getMonth() + 3);

    const app3 = await prisma.application.create({
      data: {
        applicationId: 'BIT10003',
        fullName: 'Amit Kumar',
        collegeId: 'BIT2024EE08',
        mobileNumber: '9876543212',
        email: 'amit@bit.edu',
        source: 'Hinganghat',
        destination: 'BIT Campus',
        routeNumber: 'Route 1',
        duration: '3 Months',
        startDate: app3Start,
        endDate: app3End,
        status: 'Rejected',
        rejectionReason: 'Invalid ID proof uploaded. Please re-upload a clear image.',
        approvedById: adminUser.id,
        routeId: route1.id
      }
    });

    console.log(`✅ Created application: ${app3.applicationId} (Rejected)`);

    // Create activity logs
    await prisma.activityLog.create({
      data: {
        adminId: adminUser.id,
        action: 'approved',
        applicationId: 'BIT10002',
        description: 'Application approved during seeding'
      }
    });

    await prisma.activityLog.create({
      data: {
        adminId: adminUser.id,
        action: 'rejected',
        applicationId: 'BIT10003',
        description: 'Application rejected: Invalid ID proof'
      }
    });

    console.log(`✅ Created activity logs`);

    console.log(`
╔════════════════════════════════════════════════════════╗
║       🌱 Database Seeding Complete Successfully! 🎉    ║
╠════════════════════════════════════════════════════════╣
║  Routes Created:                            5          ║
║  Admin User:                     admin / admin123      ║
║  Sample Applications:                       3          ║
║    - Pending:    BIT10001 (Rahul Sharma)              ║
║    - Approved:   BIT10002 (Priya Patel)               ║
║    - Rejected:   BIT10003 (Amit Kumar)                ║
║  Activity Logs:                             2          ║
╠════════════════════════════════════════════════════════╣
║  Login Credentials:                                    ║
║  Username: admin                                       ║
║  Password: admin123                                    ║
║                                                        ║
║  Ready to start backend: node server.js               ║
╚════════════════════════════════════════════════════════╝
    `);

  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    console.error('Details:', error);
    process.exit(1);
  }
}

main()
  .catch(e => {
    console.error('❌ Fatal error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('✅ Database connection closed');
  });