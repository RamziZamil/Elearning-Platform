# IB E-Learning Platform

A comprehensive full-stack MERN (MongoDB, Express.js, React, Node.js) e-learning platform designed specifically for International Baccalaureate (IB) schools. The platform features AI-powered content generation, role-based access control, and comprehensive learning management capabilities.

## Features

### Admin (School Owner)
- User and class management
- Bulk import/export of users via Excel/CSV
- Resource material upload for AI context
- AI prompt template configuration
- Analytics and reporting dashboard

### Teacher
- AI-assisted content creation (flashcards, quizzes, assignments)
- Class management and student monitoring
- Performance analytics with AI insights
- Resource material access

### Student
- Access to study materials (flashcards, quizzes, assignments)
- Quiz taking with auto-grading
- Assignment submission
- AI-powered personal study assistant (2 uses per week)
- Performance dashboard

## Tech Stack

### Backend
- Node.js with Express (TypeScript)
- MongoDB with Mongoose
- JWT authentication
- OpenAI API integration
- NodeMailer for email notifications

### Frontend
- React with TypeScript
- Material-UI (MUI) for components
- Tailwind CSS for custom styling
- Redux Toolkit for state management
- React Router for navigation

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- OpenAI API key
- Gmail account for SMTP (or other SMTP service)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Elearning-Platform
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

4. Configure environment variables:

Create `backend/.env`:
```env
NODE_ENV=development
PORT=5001
CLIENT_URL=http://localhost:3000

TEST_MODE=true

MONGODB_URI=your-mongodb-connection-string

JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

AI_USES_PER_WEEK=2
```

### Running the Application

1. Start the backend server:
```bash
cd backend
npm run dev
```

2. Start the frontend development server:
```bash
cd frontend
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
Elearning-Platform/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Auth middleware
│   │   ├── models/           # MongoDB models
│   │   ├── routes/           # API routes
│   │   ├── services/         # OpenAI and email services
│   │   ├── types/            # TypeScript types
│   │   ├── utils/            # Utility functions
│   │   └── server.ts         # Main server file
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── store/            # Redux store and slices
│   │   ├── types/            # TypeScript types
│   │   ├── utils/            # Utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Admin Routes (`/api/admin/*`)
- User management (CRUD)
- Class management (CRUD)
- Prompt template management
- Resource material upload
- Analytics dashboard
- Bulk user import

### Teacher Routes (`/api/teacher/*`)
- Class management
- AI content generation (flashcards, quizzes, assignments)
- Content publishing
- Student performance analytics
- Submission grading

### Student Routes (`/api/student/*`)
- Class content access
- Quiz taking and submission
- Assignment submission
- AI feedback assistant
- Performance tracking

## AI Features

The platform uses OpenAI's API to:
- Generate flashcards based on topics and resource materials
- Create quiz questions with multiple-choice options
- Generate assignment descriptions
- Provide feedback on student work (IAs, TOK essays, etc.)

AI prompt templates can be customized by admins per subject and content type.

## Email Notifications

The platform sends automated emails for:
- New content published (quizzes, assignments, flashcards)
- Deadline reminders (1 day before due date)
- Assignment graded notifications

## Security

- JWT-based authentication with HTTP-only cookies
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Rate limiting on authentication routes
- CORS and Helmet for security headers

## Testing

Run backend tests:
```bash
cd backend
npm test
```

## Production Deployment

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Build the backend:
```bash
cd backend
npm run build
```

3. Set `NODE_ENV=production` in your production environment
4. Configure production MongoDB, SMTP, and OpenAI credentials
5. Deploy backend to your server (e.g., Heroku, AWS, DigitalOcean)
6. Serve frontend build files (e.g., via Nginx, Vercel, Netlify)

## License

This project is proprietary software for educational institutions.

## Support

For issues or questions, please contact the development team.
