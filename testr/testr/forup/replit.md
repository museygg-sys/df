# Telegram Bot with AI & Admin Panel

## Overview
A Telegram bot with Groq AI integration and a complete web admin panel for managing users, conversations, media, and payments. The bot provides interactive conversations with AI and supports both free and premium content delivery via Telegram Stars.

## Current Status
✅ **Fully configured and running on Replit**
- Node.js 20 installed
- MongoDB connected
- Telegram bot active
- Groq AI configured
- Web admin panel running on port 5000

## Project Architecture
```
testr/forup/
├── start.js           # Main entry point - starts all services
├── index.js           # Telegram bot logic and AI integration
├── server.js          # Express web admin panel
├── db.js              # MongoDB connection and operations
├── package.json       # Node.js dependencies
├── views/             # EJS templates for web panel
│   ├── dashboard.ejs  # Main dashboard
│   ├── login.ejs      # Admin login
│   ├── media.ejs      # Media management
│   ├── mass-dm.ejs    # Mass messaging interface
│   ├── payments.ejs   # Payment statistics
│   └── pinned.ejs     # Pinned message management
├── public/            # Static assets (CSS)
└── media/
    ├── free/          # Free media files
    └── pay/           # Premium content (Telegram Stars)
```

## Features

### Telegram Bot
- **AI Conversations**: Powered by Groq AI (compound-mini model)
- **Conversation History**: Stores last 20 messages for context
- **Free Media**: Sends files from `media/free/`
- **Premium Content**: Payment system via Telegram Stars for `media/pay/`
- **Path Security**: Strict validation to prevent directory traversal
- **Payment Processing**: Full payment flow with pre-checkout validation

### Web Admin Panel
- **Dashboard**: Real-time statistics and recent activity
- **User Management**: View all users and their conversations
- **Media Manager**: Upload and manage free/premium content
- **Mass DM**: Send messages to multiple users
- **Pinned Messages**: Manage bot announcements
- **Payment Tracking**: View payment statistics and history
- **Secure Authentication**: Password-protected access

## Environment Variables (Secrets)
- `TELEGRAM_BOT_TOKEN` - Bot token from @BotFather
- `GROQ_API_KEY` - API key from Groq
- `MONGO_URI` - MongoDB connection string
- `ADMIN_PASSWORD` - Password for web admin panel

## How to Use

### Telegram Bot
1. Find your bot on Telegram using the username from @BotFather
2. Send `/start` to begin
3. Chat naturally - the AI will respond with personality
4. Bot may send free photos or offer premium content

### Web Admin Panel
1. Open the web preview in Replit
2. Log in with your `ADMIN_PASSWORD`
3. Access features via navigation menu:
   - Dashboard: Overview and stats
   - Media: Upload/manage files
   - Mass DM: Send bulk messages
   - Pinned: Set announcement messages
   - Payments: View revenue and transactions

## Technical Details
- **Runtime**: Node.js 20
- **Web Framework**: Express.js
- **Template Engine**: EJS
- **Database**: MongoDB
- **AI Provider**: Groq (compound-mini model)
- **Bot Framework**: Telegraf
- **File Uploads**: Multer
- **Session Management**: express-session

## Startup
The workflow runs automatically with: `node start.js`
This starts:
1. MongoDB connection
2. Web server on port 5000
3. Telegram bot

## Recent Changes (October 19, 2025)
- **NEW**: Customized conversation phases with purchase-aware behavior:
  - **Phase 1 - Salutation & Connaissance** (0-5 messages): Friendly + light flirting, ask simple questions
  - **Phase 2 - Séduction / Dirty Talk** (6-8 messages): Flirty texts, send free selfie after 3 messages, propose paid photo at end
  - **Phase 3 - Proposition vidéo exclusive** (9-12 messages): Ask if user wants exclusive video, send random paid content if yes
  - **Phase 4 - Continuation** (13+ messages): Adaptive behavior based on purchase history:
    - If user has NOT purchased: Respond disinterested, let user lead conversation
    - If user HAS purchased: Continue flirty + exclusive mode, reward loyalty
  - Added `userHasPurchased()` function to detect payment history
  - AI context now includes purchase status to inform behavioral changes
  - Phase instructions include specific media files to send (e.g., selfie.jpg, premium.jpg)
  - All phases stored in MongoDB `bot_config` collection with customizable via admin panel

## Previous Changes (October 18, 2025)
- Imported project to Replit
- Installed Node.js 20 and all dependencies
- Added missing dependencies (express, cors, ejs, multer, etc.)
- Fixed package.json start script
- Configured workflow to run on port 5000
- Verified all secrets are properly configured
- Both bot and web panel running successfully
- **Pinned messages** now automatically pinned in user chats:
  - Messages are **truly pinned** in Telegram chats (fixed at top of conversation)
  - Auto-pin when users do `/start`
  - Added "Send to all users" button in admin panel (/pinned)
  - New endpoint `/api/send-pinned-to-all` to broadcast and pin messages
  - Uses Telegram `pinChatMessage` API to pin messages in user chats
- **Advanced bot configuration system**:
  - Added `/config` page in admin panel for bot behavior settings
  - **Response Delay**: Configurable min/max delay (seconds) before bot responds for realistic timing
  - **Conversation Phases**: Define multiple phases based on user message count
  - Each phase has: name, description/instructions, and max message count
  - AI automatically adapts behavior based on current phase
  - Phase context injected into AI prompt to prevent skipping conversation steps
  - All settings stored in MongoDB `bot_config` collection
