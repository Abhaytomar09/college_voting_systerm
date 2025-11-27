const mongoose = require('mongoose');
const User = require('./server/models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/college_voting';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  const email = process.argv[2];
  
  if (!email) {
    console.log('Usage: node create-admin.js <email>');
    console.log('Example: node create-admin.js admin@example.com');
    process.exit(1);
  }
  
  try {
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );
    
    if (user) {
      console.log(`✅ Success! User "${email}" is now an admin.`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Student ID: ${user.studentId}`);
      console.log(`   Role: ${user.role}`);
    } else {
      console.log(`❌ Error: User with email "${email}" not found.`);
      console.log('   Please register the user first at /register');
    }
  } catch (error) {
    console.error('Error updating user:', error.message);
  }
  
  process.exit(0);
})
.catch(error => {
  console.error('Database connection error:', error.message);
  console.log('Make sure MongoDB is running and MONGODB_URI is correct in .env file');
  process.exit(1);
});
