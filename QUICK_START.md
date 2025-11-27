# Quick Start Guide

## 1. Installation

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

## 2. Environment Setup

Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college_voting
JWT_SECRET=change-this-to-a-random-secret-key
NODE_ENV=development
```

## 3. Start MongoDB

Make sure MongoDB is installed and running on your system.

**Windows:**
```bash
net start MongoDB
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
# OR
mongod
```

## 4. Run the Application

```bash
# Start both server and client
npm run dev
```

Or separately:

**Terminal 1:**
```bash
npm run server
```

**Terminal 2:**
```bash
cd client
npm start
```

## 5. Create an Admin User

1. Register a new user at http://localhost:3000/register
2. Create admin using the script:

```bash
node create-admin.js your-email@example.com
```

## 6. Start Using the System

1. **Login** at http://localhost:3000/login
2. **As Admin:**
   - Go to Admin Dashboard
   - Create a new election
   - Approve/reject candidate registrations
   - Publish results

3. **As Student:**
   - View elections
   - Register as candidate (during registration period)
   - Create campaigns
   - Cast votes (during voting period)
   - View published results

## Features Overview

✅ User authentication (register/login)
✅ Candidate registration
✅ Campaign management
✅ Voting system
✅ Results visualization
✅ Admin dashboard
✅ Role-based access control

## Troubleshooting

- **MongoDB not connecting:** Check if MongoDB is running and MONGODB_URI is correct
- **Port in use:** Change PORT in .env or kill the process using the port
- **Dependencies error:** Delete node_modules and package-lock.json, then reinstall

For detailed setup instructions, see SETUP.md
