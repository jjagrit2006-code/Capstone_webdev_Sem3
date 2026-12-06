const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

async function startInMemoryDev() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  process.env.MONGO_URI = uri;
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'local_in_memory_dev_secret_key';
  }
  process.env.NODE_ENV = process.env.NODE_ENV || 'development';

  const env = require('./config/env');
  const { createApp } = require('./server');
  const { seedDatabase } = require('./seed');

  await mongoose.connect(uri);
  const summary = await seedDatabase();
  console.log('In-memory MongoDB started & seeded:', summary);
  console.log('Demo credentials:');
  console.log('  Admin:     admin@portal.com / Admin@123');
  console.log('  Employer:  recruiter@techcorp.com / Employer@123');
  console.log('  Candidate: student@college.edu / Candidate@123');

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port} (in-memory dev mode)`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      await mongod.stop().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startInMemoryDev().catch((err) => {
  console.error('Failed to start in-memory dev server:', err);
  process.exit(1);
});
