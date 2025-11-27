# Online College Voting System

A full-stack web application for conducting secure online elections in colleges. This system allows students to register as candidates, create campaigns, cast votes, and view real-time election results.

## Features

### User Features
- **User Registration & Authentication**: Secure registration and login system with role-based access
- **Candidate Registration**: Students can register as candidates for various positions
- **Campaign Management**: Candidates can create and manage their campaigns with images, videos, and social links
- **Voting System**: Secure voting interface with ballot creation for multiple positions
- **Results Viewing**: View election results with charts and statistics once published

### Admin Features
- **Election Management**: Create and manage elections with configurable dates and positions
- **Candidate Approval**: Approve or reject candidate registrations
- **Dashboard**: Comprehensive admin dashboard with statistics and pending approvals
- **Results Publishing**: Control when election results are published

## Technology Stack

### Backend
- **Node.js** with **Express.js** framework
- **MongoDB** with **Mongoose** ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation

### Frontend
- **React** 18 with functional components and hooks
- **React Router** for navigation
- **Axios** for API calls
- **React Toastify** for notifications
- **Recharts** for data visualization
- **date-fns** for date formatting

## Project Structure

```
online_college_voting/
├── server/
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   └── index.js         # Server entry point
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context (Auth)
│   │   ├── pages/       # Page components
│   │   └── App.js       # Main App component
│   └── package.json
├── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Install server dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college_voting
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

3. Start the server:
```bash
npm run server
```

Or with auto-reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install client dependencies:
```bash
npm install
```

3. Start the React app:
```bash
npm start
```

### Running Both Together

From the root directory:
```bash
npm run dev
```

This will start both the server and client concurrently.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Elections
- `GET /api/elections` - Get all elections
- `GET /api/elections/:id` - Get election by ID
- `POST /api/elections` - Create election (Admin only)
- `PUT /api/elections/:id` - Update election (Admin only)
- `GET /api/elections/:id/results` - Get election results

### Candidates
- `POST /api/candidates/register` - Register as candidate
- `GET /api/candidates` - Get all candidates
- `GET /api/candidates/:id` - Get candidate by ID
- `PUT /api/candidates/:id/approve` - Approve candidate (Admin)
- `PUT /api/candidates/:id/reject` - Reject candidate (Admin)

### Campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/:id` - Get campaign by ID
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign
- `POST /api/campaigns/:id/like` - Like/Unlike campaign

### Votes
- `POST /api/votes` - Cast a vote
- `GET /api/votes/my-votes` - Get user's votes
- `GET /api/votes/election/:electionId` - Get votes for election (Admin)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `PUT /api/admin/elections/:id/status` - Update election status
- `PUT /api/admin/elections/:id/publish-results` - Publish results

## User Roles

1. **Voter**: Default role for all registered users
   - Can view elections and campaigns
   - Can cast votes
   - Can view published results

2. **Candidate**: Users who register as candidates
   - All voter permissions
   - Can create and manage campaigns
   - Can register for positions

3. **Admin**: System administrators
   - All permissions
   - Can create and manage elections
   - Can approve/reject candidates
   - Can publish results
   - Can view all statistics

## Election Workflow

1. **Admin creates an election** with positions, dates, and eligibility criteria
2. **Registration period**: Students can register as candidates
3. **Admin reviews** and approves/rejects candidate registrations
4. **Campaign period**: Approved candidates create campaigns
5. **Voting period**: Eligible voters cast their votes
6. **Results**: Admin publishes results after voting ends
7. **Public viewing**: Everyone can view published results

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation on both client and server
- Role-based access control
- One vote per position per voter enforcement
- IP tracking for votes (optional)

## Future Enhancements

- Email verification for user registration
- Image upload for candidate profiles and campaigns
- Real-time notifications
- Advanced analytics and reporting
- Export results to PDF/CSV
- Mobile app version
- Two-factor authentication
- Blockchain-based vote verification

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your college voting needs.

## Support

For issues and questions, please open an issue on the repository.
Email: admin@college.com
Password: Admin@123