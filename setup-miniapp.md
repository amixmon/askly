# Askly Mini App Setup Guide

This guide will help you set up the Askly Telegram Mini App that integrates with your existing bot.

## 🚀 Quick Start

### 1. Environment Setup

Create a `.env.local` file in the `askly/` directory:

```bash
# Database Configuration (same as your bot)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=askly
DB_USER=root
DB_PASSWORD=your_password

# Telegram Bot Configuration
BOT_TOKEN=your_bot_token_here
BOT_USERNAME=your_bot_username

# Environment
NODE_ENV=development
```

### 2. Install Dependencies

Dependencies are already installed, but if you need to reinstall:

```bash
cd askly
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

The Mini App will be available at `http://localhost:3000`

## 🔧 Bot Integration

### Setting up the Mini App in BotFather

1. Open [@BotFather](https://t.me/BotFather) in Telegram
2. Send `/mybots`
3. Select your bot
4. Choose "Bot Settings" → "Menu Button"
5. Send your Mini App URL: `https://your-domain.com` (for production) or use ngrok for development

### Development with ngrok

For local development, use ngrok to expose your localhost:

```bash
# Install ngrok if you haven't
npm install -g ngrok

# Expose your Next.js app
ngrok http 3000
```

Use the ngrok HTTPS URL in BotFather.

## 📱 Features Implemented

### ✅ Core Features
- **User Authentication**: Telegram Mini App authentication
- **Question Feed**: Browse and view questions with answers
- **Ask Questions**: Create new questions with categories
- **Answer System**: Reply to questions directly in the app
- **Leaderboard**: Real-time rankings with different time periods
- **User Profiles**: View and edit profile settings

### 🔄 Adapted from Bot
- **Database Integration**: Reuses your existing bot database
- **User System**: Same user management with Mini App auth
- **Points & Rewards**: Same gamification system
- **Category System**: Same question categorization
- **Anonymous Mode**: Privacy settings preserved

### 🆕 Mini App Enhancements
- **Rich UI**: Beautiful web interface vs. text-based bot
- **Real-time Updates**: Live feed updates (when WebSocket is added)
- **Better UX**: Native mobile app experience
- **Enhanced Navigation**: Tab-based navigation
- **Responsive Design**: Works on all screen sizes

## 🛠️ Architecture

```
Mini App Stack:
┌─────────────────────────────────────┐
│ Frontend (Next.js 15 + React 19)    │
│ • TWA SDK Integration               │
│ • React Query for data management   │
│ • Tailwind CSS for styling         │
│ • TypeScript for type safety       │
└─────────────────────────────────────┘
                  ↕ HTTP API
┌─────────────────────────────────────┐
│ API Routes (Next.js API)            │
│ • Authentication (/api/auth)        │
│ • Questions (/api/questions)        │
│ • Leaderboard (/api/leaderboard)    │
│ • User Management (/api/user)       │
└─────────────────────────────────────┘
                  ↕ MySQL
┌─────────────────────────────────────┐
│ Existing Bot Database               │
│ • Same tables and structure         │
│ • Shared with your Telegram bot    │
└─────────────────────────────────────┘
```

## 🔧 Development

### File Structure

```
askly/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   ├── page.tsx          # Main app page
│   │   └── layout.tsx        # Root layout
│   ├── components/           # React components
│   │   ├── QuestionCard.tsx
│   │   ├── QuestionFeed.tsx
│   │   ├── AskQuestionForm.tsx
│   │   ├── Leaderboard.tsx
│   │   ├── UserProfile.tsx
│   │   └── Navigation.tsx
│   ├── contexts/             # React contexts
│   │   └── AuthContext.tsx
│   ├── hooks/                # Custom hooks
│   │   ├── useQuestions.ts
│   │   └── useLeaderboard.ts
│   ├── lib/                  # Utilities
│   │   ├── database.ts
│   │   └── telegram.ts
│   └── types/                # TypeScript types
│       └── index.ts
```

### Key Components

- **AuthContext**: Manages Telegram authentication and user state
- **QuestionFeed**: Displays paginated questions with answers
- **AskQuestionForm**: Form for creating new questions
- **Leaderboard**: Rankings and community statistics
- **UserProfile**: Profile management and statistics
- **Navigation**: Bottom tab navigation

### API Endpoints

- `POST /api/auth` - Authenticate with Telegram init data
- `GET /api/questions` - Fetch questions with pagination
- `POST /api/questions` - Create new question
- `GET /api/questions/[id]` - Get specific question with answers
- `POST /api/questions/[id]/answers` - Create answer for question
- `GET /api/leaderboard` - Fetch leaderboard data
- `GET /api/user/[id]` - Get user profile
- `PATCH /api/user/[id]` - Update user profile

## 🚀 Deployment

### Production Setup

1. **Database**: Use the same MySQL database as your bot
2. **Environment**: Set production environment variables
3. **Domain**: Deploy to a secure HTTPS domain
4. **BotFather**: Update your bot's menu button URL

### Recommended Hosting

- **Vercel**: Easy deployment with Next.js
- **Railway**: Good for full-stack apps with database
- **DigitalOcean**: VPS with more control

## 🔄 Next Steps

1. **Test the basic functionality** with your bot database
2. **Add WebSocket support** for real-time updates
3. **Implement badge shop** interface
4. **Add analytics dashboard** with charts
5. **Enhance with more bot features** (mentorship, social sharing)

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection**: Ensure your database credentials are correct
2. **Telegram Auth**: Make sure you're opening the app from within Telegram
3. **CORS Issues**: Check your API routes are properly configured
4. **Build Errors**: Ensure all TypeScript types are properly defined

### Development Tips

- Use browser DevTools to debug Telegram WebApp API
- Test with Telegram Desktop and mobile apps
- Use ngrok for local development testing
- Check browser console for Mini App specific errors

## 📚 Resources

- [Telegram Mini Apps Documentation](https://core.telegram.org/bots/webapps)
- [TWA SDK Documentation](https://github.com/twa-dev/sdk)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [React Query Documentation](https://tanstack.com/query/latest)
