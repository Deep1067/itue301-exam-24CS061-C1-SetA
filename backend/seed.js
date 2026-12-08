require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');

const hubsData = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed Hubs (upsert by name so script is idempotent)
    const seededHubs = [];
    for (const hubItem of hubsData) {
      const hub = await Hub.findOneAndUpdate(
        { name: hubItem.name },
        { $set: hubItem },
        { upsert: true, new: true, runValidators: true }
      );
      seededHubs.push(hub);
    }

    // Seed Customer and Delivery Agent directly in MongoDB
    const customerPasswordHash = await bcrypt.hash('Customer@123', 10);
    const agentPasswordHash = await bcrypt.hash('Agent@123', 10);

    const customer = await Customer.findOneAndUpdate(
      { email: 'customer@swiftparcel.com' },
      {
        $set: {
          name: 'Aarav Patel',
          email: 'customer@swiftparcel.com',
          password: customerPasswordHash,
          phone: '9876543210',
          role: 'customer',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const agent = await Customer.findOneAndUpdate(
      { email: 'agent@swiftparcel.com' },
      {
        $set: {
          name: 'Rohan Sharma',
          email: 'agent@swiftparcel.com',
          password: agentPasswordHash,
          phone: '9876500001',
          role: 'agent',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    // Seed sample parcels for the demo customer if none exist yet
    const existingCount = await Parcel.countDocuments({ customerId: customer._id });
    if (existingCount === 0) {
      await Parcel.insertMany([
        {
          trackingId: 'SP1765180000101',
          customerId: customer._id,
          originHubId: seededHubs[0]._id,
          destinationCity: 'Mumbai',
          weightKg: 2,
          serviceType: 'express',
          charge: 135,
          status: 'booked',
        },
        {
          trackingId: 'SP1765180000102',
          customerId: customer._id,
          originHubId: seededHubs[1]._id,
          destinationCity: 'Pune',
          weightKg: 3,
          serviceType: 'standard',
          charge: 110,
          status: 'in-transit',
        },
      ]);
    }

    console.log('\nSeeded Hubs:');
    seededHubs.forEach((h) => {
      console.log(`- ${h.name} (${h.city}, ${h.pincode}) | operational=${h.isOperational} | _id=${h._id}`);
    });

    console.log('\nDemo Accounts:');
    console.log(`- Customer: ${customer.email} / Customer@123 (role: ${customer.role})`);
    console.log(`- Agent:    ${agent.email} / Agent@123 (role: ${agent.role})`);

    await mongoose.disconnect();
    console.log('\nSeeding completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seed();
