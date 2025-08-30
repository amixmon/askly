# 🧪 Testing Your Askly Mini App

## 🔧 **Development Testing (Current Setup)**

I've added development mode support so you can test locally without Telegram:

### 1. **Local Testing (Browser)**
```bash
cd askly
npm run dev
```

Open `http://localhost:3000` in your browser. The app will:
- ✅ Use mock Telegram user data in development
- ✅ Create a test user in your database
- ✅ Allow you to test all functionality
- ✅ Show the full UI and features

### 2. **Database Setup**
Make sure your bot's database is running and create `.env.local`:

```bash
# In askly/.env.local
DB_HOST=localhost
DB_PORT=3306
DB_NAME=askly
DB_USER=root
DB_PASSWORD=your_password

BOT_TOKEN=your_bot_token
BOT_USERNAME=your_bot_username
NODE_ENV=development
```

## 📱 **Real Telegram Testing**

To test in actual Telegram (for production-like testing):

### Step 1: Install ngrok
```bash
npm install -g ngrok
```

### Step 2: Expose your local server
```bash
# In a new terminal, while your dev server is running
ngrok http 3000
```

You'll get output like:
```
Forwarding  https://abc123.ngrok.io -> http://localhost:3000
```

### Step 3: Configure in BotFather

1. **Open [@BotFather](https://t.me/BotFather) in Telegram**
2. **Send `/mybots`**
3. **Select your bot**
4. **Choose "Bot Settings" → "Menu Button"**
5. **Send your ngrok URL**: `https://abc123.ngrok.io`
6. **Set button text**: "Open Askly" or "🚀 Launch App"

### Step 4: Test in Telegram

1. **Open your bot in Telegram**
2. **Tap the menu button** (bottom left, next to text input)
3. **Your Mini App will open** with real Telegram authentication!

## 🎯 **What You Can Test**

### ✅ **Working Features:**
- **Question Feed**: Browse community questions
- **Ask Questions**: Create new questions with categories
- **Answer System**: Reply to questions
- **User Profile**: View and edit profile settings
- **Leaderboard**: See rankings and statistics
- **Navigation**: Tab-based mobile interface

### 🔄 **Test Scenarios:**

1. **Basic Flow:**
   - Ask a question → See it in feed
   - Answer someone's question → Get points
   - Check leaderboard → See your ranking

2. **Profile Management:**
   - Toggle anonymous mode
   - Change display name
   - View your statistics

3. **UI/UX:**
   - Test on mobile (responsive design)
   - Try different screen sizes
   - Test navigation between tabs

## 🐛 **Troubleshooting**

### Database Connection Issues
```bash
# Test if your bot's database is accessible
mysql -u root -p askly
# Should connect to your existing bot database
```

### Development Mode Not Working
- Check browser console for errors
- Ensure `.env.local` is properly configured
- Verify the dev server is running on port 3000

### Telegram Integration Issues
- Make sure ngrok is running and accessible
- Check that BotFather menu button URL is correct
- Ensure your bot token is valid

## 🚀 **Quick Start Commands**

```bash
# 1. Start development server
cd askly
npm run dev

# 2. In another terminal, expose with ngrok
ngrok http 3000

# 3. Copy the ngrok HTTPS URL to BotFather

# 4. Test in Telegram by opening your bot and tapping the menu button
```

## 📊 **Database Integration**

The Mini App uses your **existing bot database**, so:
- ✅ All existing users, questions, and answers are available
- ✅ Points and leaderboard data is shared
- ✅ Both bot and Mini App work together
- ✅ No data migration needed

## 🎨 **Current UI Features**

- **📱 Mobile-first design** - Optimized for Telegram mobile
- **🎨 Beautiful interface** - Modern, clean design
- **⚡ Fast interactions** - React Query caching
- **🔄 Real-time feel** - Instant UI updates
- **🎯 Intuitive navigation** - Bottom tab bar
- **🌙 Theme support** - Adapts to Telegram theme

## 🔜 **Ready to Add Next:**

1. **Badge Shop Interface** - Visual shopping experience
2. **Analytics Dashboard** - Charts and graphs
3. **Mentorship System** - Connect with mentors
4. **Real-time Updates** - WebSocket integration
5. **Social Features** - Sharing and connections

---

**🎉 Your bot is now a beautiful Mini App!** Test it locally first, then use ngrok + BotFather for full Telegram integration.
