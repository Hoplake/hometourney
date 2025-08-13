# 🎮 Uno Scorekeeping App

A modern, responsive web application for tracking Uno game scores with friends. Built with React, Node.js, and PostgreSQL.

## ✨ Features

- **User Authentication**: Secure signup and login with JWT tokens
- **Game Management**: Create, edit, and delete Uno games
- **Player Tracking**: Add players and update scores in real-time
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Dark Mode**: Toggle between light and dark themes
- **Real-time Updates**: Instant score updates and game management

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Prisma** - Database ORM
- **PostgreSQL** - Relational database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd uno-scorekeeping-app
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp server/env.example server/.env
   
   # Edit the .env file with your database credentials
   # DATABASE_URL="postgresql://username:password@localhost:5432/uno_scorekeeping"
   # JWT_SECRET="your-super-secret-jwt-key"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push the schema to your database
   npm run db:push
   ```

5. **Start the development servers**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately:
   # Backend: npm run server:dev
   # Frontend: npm run client:dev
   ```

6. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📁 Project Structure

```
uno-scorekeeping-app/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/               # Source code
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   └── index.css      # Global styles
│   └── package.json
├── server/                # Node.js backend
│   ├── routes/            # API routes
│   ├── middleware/        # Express middleware
│   ├── prisma/            # Database schema
│   └── index.js           # Server entry point
└── package.json           # Root package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### Games
- `GET /api/games` - Get user's games
- `POST /api/games` - Create new game
- `GET /api/games/:id` - Get specific game
- `PUT /api/games/:id` - Update game
- `DELETE /api/games/:id` - Delete game

### Players
- `POST /api/players` - Add player to game
- `PUT /api/players/:id` - Update player score
- `DELETE /api/players/:id` - Remove player
- `GET /api/players/game/:gameId` - Get game players

## 🎨 UI Components

- **Navbar** - Navigation with dark mode toggle
- **Auth Forms** - Login and signup forms
- **Dashboard** - Game overview and management
- **Game View** - Player list and score management
- **Modals** - Add/edit forms

## 🌙 Dark Mode

The app includes a built-in dark mode that:
- Persists user preference
- Respects system preferences
- Provides smooth transitions
- Maintains accessibility

## 📱 Responsive Design

- Mobile-first approach
- Touch-friendly interfaces
- Optimized for all screen sizes
- Progressive enhancement

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- CORS protection
- Input validation
- SQL injection prevention (Prisma)

## 🚀 Deployment

### Render (Recommended)

1. **Backend Deployment**
   - Connect your GitHub repository
   - Set environment variables:
     - `DATABASE_URL`
     - `JWT_SECRET`
     - `NODE_ENV=production`
   - Build command: `npm install && npm run db:generate`
   - Start command: `npm start`

2. **Frontend Deployment**
   - Build command: `npm install && npm run build`
   - Publish directory: `build`

3. **Database**
   - Use Render's managed PostgreSQL
   - Set up automatic backups

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@host:port/database"

# JWT Secret (generate a strong secret)
JWT_SECRET="your-super-secret-jwt-key"

# Server Configuration
PORT=5000
NODE_ENV=production

# Frontend URL (for CORS)
FRONTEND_URL="https://your-app-name.onrender.com"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:
1. Check the console for error messages
2. Verify your database connection
3. Ensure all environment variables are set
4. Check that all dependencies are installed

## 🔮 Future Enhancements

- [ ] Game history and analytics
- [ ] Invite friends via game links
- [ ] Real-time updates with WebSockets
- [ ] Push notifications for turn reminders
- [ ] Support for different card games
- [ ] Game statistics and leaderboards
- [ ] Export game data
- [ ] Multi-language support

---

Built with ❤️ using React, Node.js, and Tailwind CSS 