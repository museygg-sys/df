# Telegram Bot with Groq AI & Web Control Panel

## Overview
This is a Telegram bot powered by Groq AI for intelligent conversations. It stores chat history in MongoDB, handles media delivery, and includes a comprehensive secure web control panel for managing and monitoring the bot with advanced features.

## Project Structure
- `forup/` - Main project directory
  - `index.js` - Telegram bot logic with Telegraf and Groq integration
  - `server.js` - Express.js web server for admin panel
  - `start.js` - Main entry point that starts both bot and web server
  - `db.js` - MongoDB connection and operations
  - `views/` - EJS templates for web panel
    - `dashboard.ejs` - Main admin dashboard with stats and pinned message
    - `login.ejs` - Secure login page
    - `media.ejs` - Media upload/management interface
    - `mass-dm.ejs` - Mass messaging interface
    - `pinned.ejs` - Pinned message management
    - `payments.ejs` - Payment statistics
    - `partials/` - Reusable components (header, nav)
  - `public/` - Static assets (CSS)
  - `media/` - Media files for bot
    - `free/` - Free media files
    - `pay/` - Premium content requiring Telegram Stars payment

## Technology Stack
- Node.js 20
- Telegraf (Telegram Bot Framework)
- Groq AI SDK (compound-mini model)
- MongoDB (conversation history, media configs, payments, pinned messages)
- Express.js (web server)
- EJS (templating)
- Telegram Stars (payment system)
- Session-based authentication
- Multer (file uploads)

## Features

### Telegram Bot
- AI-powered conversations using Groq AI
- Conversation history (stores last 20 messages per user)
- Media file delivery (photos, documents)
- Premium content with Telegram Stars payment integration
- Secure file path validation

### Web Control Panel

#### Core Features
- **Secure Authentication**: Password-protected admin panel with session management
- **Real-time Statistics**: Total messages, users, and AI responses
- **User Management**: View all users with message counts and activity
- **Conversation Viewer**: Read complete chat histories
- **Recent Messages**: Monitor latest bot interactions
- **Auto-refresh**: User list updates every 30 seconds

#### Advanced Features
- **Media Upload & Management**:
  - Upload files to free/ or pay/ folders
  - Configure pricing for premium content (Telegram Stars)
  - View and delete media files
  - Authenticated-only media preview (no public access)

- **Conversation History Deletion**:
  - Delete chat history for specific users
  - Integrated into conversation viewer
  - Confirmation dialog protection

- **Mass Direct Messaging**:
  - Select specific users or broadcast to all
  - Send custom messages to multiple users
  - Real-time success/failure tracking

- **Message Pinning**:
  - Set a pinned message visible in dashboard
  - Update pinned message anytime
  - Stored in MongoDB

- **Payment Statistics**:
  - Track all Telegram Stars transactions
  - Display total payments and revenue
  - View recent payment history
  - Auto-save when users purchase content

## Security Features

### Authentication & Session Security
- Password-based authentication (ADMIN_PASSWORD required)
- Session regeneration on login
- HttpOnly cookies
- SameSite cookie protection
- Secure cookies in production
- All admin endpoints protected with requireAuth middleware

### Media Security
- **NO public media directory** - all media requires authentication
- Authenticated `/media/preview/:category/:filename` endpoint
- Category allowlist validation (only 'free' and 'pay')
- Path traversal prevention:
  - Filename sanitization (removes .., /, \)
  - Path resolution validation
  - All paths verified to stay within media directory
- File upload limits (10MB max)
- Filename sanitization (alphanumeric characters only)

### Input Validation
- Category validation on all routes
- Filename validation and sanitization
- Path resolution checks on all file operations
- Protected against directory traversal attacks

## Environment Variables Required
- `TELEGRAM_BOT_TOKEN` - Your Telegram bot token from @BotFather
- `MONGO_URI` - MongoDB connection string
- `GROQ_API_KEY` - Groq AI API key
- `ADMIN_PASSWORD` - Password for web panel access
- `SESSION_SECRET` (optional) - Secret for session encryption

## Running the Application
The bot and web server run together on port 5000:
- Web Panel: Accessible at the Repl URL
- Bot: Runs in background, accessible via Telegram

## Recent Changes (October 18, 2025)

### Initial Setup
- ✅ Imported from GitHub repository
- ✅ Set up Node.js 20 environment
- ✅ Configured environment variables
- ✅ Installed all dependencies
- ✅ Created secure web control panel
- ✅ Implemented authentication system
- ✅ Added statistics and monitoring features

### Advanced Features Added
- ✅ Media upload/management system with pricing
- ✅ Conversation history deletion
- ✅ Mass DM broadcasting system
- ✅ Pinned message management (visible in dashboard)
- ✅ Payment statistics and tracking
- ✅ Navigation system with reusable partials

### Security Improvements
- ✅ Removed public media directory exposure
- ✅ Implemented authenticated media preview endpoint
- ✅ Added path traversal prevention
- ✅ Category allowlist validation
- ✅ Filename sanitization
- ✅ Path resolution validation
- ✅ File size limits
- ✅ All endpoints secured with authentication

## MongoDB Collections
- `messages` - Chat history and AI responses
- `payments` - Telegram Stars payment records
- `pinned_messages` - Pinned message content
- `media_configs` - Media file configurations and pricing

## User Preferences
- Language: French interface for web panel
- Security: Strong authentication and input validation required
- File organization: All code in forup/ directory
