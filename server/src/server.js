const dotenv = require('dotenv');
const connectDB = require('./config/db');
const app = require('./app');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return;

  const existing = await User.findOne({ email });
  if (existing) return;

  await User.create({
    name: 'System Admin',
    email,
    password,
    role: 'admin',
  });

  console.log('Default admin created');
};

const start = async () => {
  await connectDB();
  await seedAdmin();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start();
