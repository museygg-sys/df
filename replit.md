# Telegram Bot with Groq AI & Web Control Panel

## Overview

This is an AI-powered Telegram bot that acts as an OnlyFans-style content creator agent. It uses Groq AI for intelligent conversations, MongoDB for data persistence, and includes a comprehensive web-based admin control panel. The bot manages user conversations with context awareness, delivers free and premium media content, and integrates Telegram Stars for payments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Core Application Structure

**Multi-Service Architecture**
- Three independent services started via a single entry point (`start.js`)
- **Telegram Bot Service** (`index.js`): Handles user interactions and AI conversations
- **Web Server Service** (`server.js`): Express-based admin panel on port 5000
- **Database Service** (`db.js`): Centralized MongoDB operations

**Rationale**: Separating concerns allows independent scaling and maintenance of bot logic, web interface, and data layer. The unified entry point simplifies deployment while maintaining modularity.

### AI Conversation System

**Groq AI Integration with Context Management**
- Uses `groq-sdk` with `compound-mini` model (referenced in code as llama-3.1-70b-versatile in README)
- Maintains rolling 20-message conversation history per user
- System prompt engineered to act as OnlyFans creator with specific behavioral rules
- Dual-format response handling: plain text for messages, JSON for media actions

**Design Decision**: The 20-message limit balances context quality with API payload size and cost. The dual-format response system (text vs JSON commands) allows the AI to both converse naturally and trigger programmatic actions like media delivery.

**Pros**: Rich conversational context, flexible action system
**Cons**: Token usage scales with conversation length, requires careful prompt engineering

### Data Architecture

**MongoDB Collections Structure**
1. `messages` - User conversation history (indexed on user_id + timestamp)
2. `media_config` - Media file metadata and pricing
3. `pinned_messages` - Bot-wide announcements
4. `payments` - Telegram Stars payment records
5. `bot_config` - Bot behavior configuration (response delays, conversation phases)

**Phase-Based User Journey**
- Introduction phase (5 messages): Simple engagement questions
- Engagement phase (10 messages): Share free content
- Premium phase (unlimited): Offer paid content

**Rationale**: Structured phases create a natural progression from cold contact to monetization. Indexing on user_id and timestamp optimizes the frequent "last N messages" queries.

### Media Delivery System

**Two-Tier Content Structure**
- `media/free/`: No-cost content (selfie.jpg, preview.jpg)
- `media/pay/`: Premium content requiring Telegram Stars payment (premium.jpg, pro.jpg, guide.pdf)

**Security Implementation**
- Path traversal prevention via directory validation
- Whitelist-based category validation (`ALLOWED_CATEGORIES`)
- Resolved path comparison against base media directory
- Filename sanitization on upload

**Rationale**: Separating free and paid content at the filesystem level provides clear boundaries and simplifies access control. Security checks prevent malicious file access attempts.

**Alternatives Considered**: Database-stored binary files were rejected due to MongoDB document size limits and complexity.

### Authentication & Session Management

**Session-Based Authentication**
- `express-session` with in-memory store
- bcrypt password hashing for admin credentials
- Session-protected routes for admin panel
- Environment variable for admin password (`ADMIN_PASSWORD`)

**Rationale**: Session-based auth is simpler than JWT for a single-admin scenario. In-memory sessions are acceptable for single-instance deployments.

**Limitation**: Sessions don't persist across server restarts and won't scale horizontally without external session store.

### Payment Integration

**Telegram Stars Native Payment System**
- Pre-checkout validation flow
- Payment tracking in MongoDB
- User-level payment history
- Price configuration per media item

**Rationale**: Telegram Stars provides native payment infrastructure without external payment processors, reducing complexity and fees.

### File Upload System

**Multer with Dynamic Routing**
- Category-based destination routing (free/pay)
- Timestamp-prefixed filenames prevent collisions
- Recursive directory creation
- Filename sanitization (alphanumeric + dots/dashes only)

**Security Measures**: Category whitelist validation, path resolution checks, filename character restrictions.

## External Dependencies

### Third-Party Services

**Telegram Bot API** (via Telegraf)
- Bot framework: `telegraf` v4.16.3
- Handles message routing, media sending, payment flows
- Requires: `TELEGRAM_BOT_TOKEN` environment variable

**Groq AI API**
- AI model provider: `groq-sdk` v0.7.0
- Model: compound-mini (referenced as llama-3.1-70b-versatile in docs)
- Requires: `GROQ_API_KEY` environment variable
- Purpose: Natural language conversation generation and command interpretation

**MongoDB**
- Database: `mongodb` driver v6.20.0
- Connection: `MONGO_URI` environment variable
- Collections: messages, media_config, pinned_messages, payments, bot_config
- Indexes: user_id+timestamp (messages), filename (media_config), user_id+timestamp (payments)

### NPM Packages

**Backend Framework**
- `express` v4.18.2 - Web server for admin panel
- `express-session` v1.17.3 - Session management
- `cors` v2.8.5 - Cross-origin resource sharing

**Template Engine**
- `ejs` v3.1.9 - Server-side rendering for admin views

**Security & Authentication**
- `bcryptjs` v2.4.3 - Password hashing

**File Handling**
- `multer` v1.4.5-lts.1 - Multipart form data and file uploads

**Configuration**
- `dotenv` v16.6.1 - Environment variable management

### Environment Variables Required

```
TELEGRAM_BOT_TOKEN - Telegram bot token from @BotFather
GROQ_API_KEY - Groq AI API key
MONGO_URI - MongoDB connection string
ADMIN_PASSWORD - Web panel admin password
BOT_TOKEN - Alternative name for TELEGRAM_BOT_TOKEN
```

### Static Assets

**File Storage**
- Local filesystem for media files
- `/media/free/` - Public content
- `/media/pay/` - Premium content
- `/public/` - CSS stylesheets for web interface