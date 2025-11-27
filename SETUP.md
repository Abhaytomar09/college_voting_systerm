# Setup Guide

## Quick Start

### 1. Install Dependencies

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd client
npm install
cd ..
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college_voting
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

**Important:** Change the JWT_SECRET to a secure random string in production!

### 3. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# Start MongoDB service
net start MongoDB
```

**Mac/Linux:**
```bash
# Start MongoDB
sudo systemctl start mongod
# OR
mongod
```

**Using MongoDB Atlas (Cloud):**
- Create a free account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get your connection string
- Update MONGODB_URI in .env file

### 4. Run the Application

**Option 1: Run both server and client together**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 (Backend):
```bash
npm run server
# OR for auto-reload
npm run server
```

Terminal 2 (Frontend):
```bash
cd client
npm start
```

### 5. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## Creating Your First Admin User

To create an admin user, you'll need to manually update the database or register normally and then update the role:

### Method 1: Using MongoDB Compass or MongoDB Shell

1. Connect to your MongoDB database
2. Navigate to the `users` collection
3. Find your user document
4. Update the `role` field from `"voter"` to `"admin"`

### Method 2: Using MongoDB Shell Command

```bash
mongo
use college_voting
db.users.updateOne({email: "your-email@example.com"}, {$set: {role: "admin"}})
```

### Method 3: Using Node.js Script

Create a file `create-admin.js` in the root:
```javascript
const mongoose = require('mongoose');
const User = require('./server/models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  const email = process.argv[2];
  if (!email) {
    console.log('Usage: node create-admin.js <email>');
    process.exit(1);
  }
  
  const user = await User.findOneAndUpdate(
    { email },
    { role: 'admin' },
    { new: true }
  );
  
  if (user) {
    console.log(`User ${email} is now an admin`);
  } else {
    console.log(`User ${email} not found`);
  }
  
  process.exit(0);
});
```

Then run:
```bash
node create-admin.js your-email@example.com
```

## Default Routes

- `/` - Home page
- `/login` - Login page
- `/register` - Registration page
- `/elections` - All elections
- `/elections/:id` - Election details
- `/elections/:id/vote` - Voting page
- `/elections/:id/results` - Results page
- `/campaigns` - All campaigns
- `/campaigns/:id` - Campaign details
- `/profile` - User profile
- `/admin/dashboard` - Admin dashboard (admin only)

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify MongoDB port (default: 27017)

### Port Already in Use
- Change PORT in .env file
- Or kill the process using the port:
  - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:5000 | xargs kill`

### Module Not Found Errors
- Run `npm install` in both root and client directories
- Delete `node_modules` and `package-lock.json`, then reinstall

### CORS Issues
- Ensure backend is running on port 5000
- Check proxy setting in client/package.json

## Development Tips

1. **Auto-reload:** Use `npm run server` with nodemon for automatic server restarts
2. **Database GUI:** Use MongoDB Compass for easier database management
3. **API Testing:** Use Postman or Thunder Client (VS Code extension) to test API endpoints
4. **Logs:** Check console for detailed error messages

## Production Deployment

1. Set `NODE_ENV=production` in .env
2. Build the React app: `cd client && npm run build`
3. Update MongoDB connection string for production
4. Use a secure JWT_SECRET
5. Set up HTTPS
6. Configure environment variables on your hosting platform
7. Consider using PM2 or similar for process management

## Support

For issues, check:
1. All environment variables are set correctly
2. MongoDB is running and accessible
3. All dependencies are installed
4. Ports are not in use by other applications
