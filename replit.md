# Telegram Userbot with OpenRouter AI & Web Control Panel

## Overview

This is an AI-powered Telegram **userbot** (automated user account) that acts as an OnlyFans-style content creator agent. It uses GramJS for Telegram MTProto API access, OpenRouter AI for intelligent conversations, MongoDB for data persistence, and includes a comprehensive web-based admin control panel. The userbot appears as a normal user account, manages conversations with context awareness, and delivers free/premium media content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Core Application Structure

**Hybrid Multi-Service Architecture**
- Four independent services started via a single entry point (`start.js`)
- **Userbot Service** (`index.js`): GramJS-based user account for natural conversations and AI interactions
- **Payment Bot Service** (`payment-bot.js`): Telegraf-based official bot for Telegram Stars payments
- **Web Server Service** (`server.js`): Express-based admin panel on port 5000
- **Database Service** (`db.js`): Centralized MongoDB operations + inter-bot communication

**Hybrid Payment Architecture** (Date: October 2025)
- **Why Hybrid**: Userbots cannot directly handle Telegram Stars payments (API limitation)
- **Solution**: Dual-bot system where userbot handles conversations, payment bot handles transactions
- **Communication**: MongoDB `payment_requests` collection with 30-min expiring tokens
- **Flow**: Userbot creates payment request → Sends deep link to payment bot → User pays → Payment bot delivers content
- **Health Monitoring**: 4-stage health check (8 seconds) ensures payment bot is responsive before marking ready
- **Fail-Safe**: process.exit(1) on polling failure triggers automatic restart via Replit supervisor

**Rationale**: Separating concerns allows independent scaling and maintenance. The hybrid architecture solves the userbot payment limitation while maintaining natural conversation flow. MongoDB-based token system provides secure, time-limited payment authorization.

### AI Conversation System

**OpenRouter AI Integration with Context Management**
- Uses OpenRouter API with `meta-llama/llama-3-70b-instruct` model (uncensored, high quality)
- Persona: "Léa, 22 ans, influenceuse à Paris" - acts as real person, not AI
- Maintains rolling 20-message conversation history per user
- **Optimized prompt engineering**: Short SMS-style responses (3-10 words), natural French with light typos
- Dual-format response handling: plain text for messages, JSON for media actions
- **Timezone-aware responses**: Bot adapts behavior based on configurable GMT offset (default: GMT+1 for Paris)
- **Time-since-last-message tracking**: Bot adjusts responses naturally based on conversation gaps (minutes/hours/days)
- **Strict file validation**: Auto-replacement system prevents "file not found" errors by validating AI-suggested filenames
- **Realistic typing indicator**: Shows "typing..." animation (1-3 seconds) before each response for natural conversation flow

**Design Decision**: The 20-message limit balances context quality with API payload size and cost. The dual-format response system (text vs JSON commands) allows the AI to both converse naturally and trigger programmatic actions like media delivery. Time awareness ensures realistic behavior (e.g., not saying "Bonne nuit" at 8am Paris time). Optimized prompt structure enforces short, natural responses like real SMS conversations.

**Time-Aware Behavior Examples**:
- Morning (6h-12h): "Coucou bb 😊", coffee/breakfast topics
- Afternoon (12h-18h): "Ça va ? 😊", daily activities
- Evening (18h-23h): "Salut bébé 😘", intimate conversations
- Night (23h-6h): "T'arrives pas à dormir ? 😏", very intimate

**Pros**: Rich conversational context, flexible action system, realistic time-based interactions, natural SMS-style communication, strict file validation
**Cons**: Token usage scales with conversation length, requires careful prompt engineering

### Data Architecture

**MongoDB Collections Structure**
1. `messages` - User conversation history (indexed on user_id + timestamp)
2. `media_config` - Media file metadata and pricing
3. `pinned_messages` - Bot-wide announcements
4. `payments` - Telegram Stars payment records (tracks successful purchases)
5. `payment_requests` - **NEW**: Temporary payment tokens for hybrid bot communication
   - `token`: Unique random ID for payment authorization
   - `userId`: Telegram user ID
   - `file`: Path to premium content (e.g., "pay/provideo3.mp4")
   - `price`: Price in Telegram Stars
   - `createdAt`: Auto-expires after 30 minutes (TTL index)
   - Auto-cleanup every 5 minutes via `cleanupExpiredTokens()`
6. `bot_config` - Bot behavior configuration (response delays, conversation phases, timezone settings, human mode)
   - `responseDelay`: {min, max} seconds for bot response simulation
   - `humanMode`: {enabled, delayMin, delayMax} for 5-10 minute realistic delays
   - `gmtOffset`: Timezone offset for location-aware responses (default: 1 for Paris GMT+1)
   - `phases`: Array of conversation phases with descriptions and message count thresholds

**Phase-Based User Journey (5 Phases)**
- **PHASE_1** (messages 1-5): Discussion légère - Natural connection, friendly style, NO sexy content
- **PHASE_2** (messages 6-8): Séduction/dirty talk - Progressively sexualize conversation with hints
- **PHASE_3** (messages 9-11): First free selfie - Send random selfie (selfie.jpg/selfie2/selfie3/selfie4) with flirty text
- **PHASE_4** (messages 12-15): Premium photo/video - Send prophoto1.jpg OR provideo1.mp4 (paid, random) with teasing message
- **PHASE_5** (messages 16+): Exclusive video content - Send provideo2.mp4 OR provideo3.mp4 OR prophoto2.jpg (paid, random) if user has purchased

**Purchase-Aware Behavior**:
- Non-purchasers in Phase 4+: Bot becomes distant/vexed ("Ah t'es comme les autres 😅")
- Purchasers in Phase 5: Bot becomes attached/exclusive with personalized content

**Rationale**: Structured 5-phase progression creates natural escalation from cold contact to monetization. Message count thresholds ensure consistent pacing. Indexing on user_id and timestamp optimizes frequent "last N messages" queries. Purchase detection adapts bot personality to incentivize conversions.

### Media Delivery System

**Two-Tier Content Structure**
- `media/free/`: No-cost content (used in Phase 3)
  - selfie.jpg, selfie2.jpg, selfie3.jpg, selfie4.jpg (random selection)
- `media/pay/`: Premium content requiring Telegram Stars payment
  - prophoto1.jpg (Phase 4 photo option)
  - provideo1.mp4 (Phase 4 video option)
  - prophoto2.jpg (Phase 5 photo option)
  - provideo2.mp4, provideo3.mp4 (Phase 5 exclusive video options)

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

**Telegram MTProto API** (via GramJS)
- Userbot framework: `telegram` (GramJS) - NodeJS/Browser MTProto API client
- Full MTProto protocol implementation for user account automation
- Handles message routing as normal user, media sending, reading receipts
- Requires: API ID, API Hash, Session String, Phone Number (configured via web panel /userbot)
- **No bot token needed** - uses real user account authentication

**OpenRouter AI API**
- AI model provider: OpenRouter (via fetch API)
- Model: cognitivecomputations/dolphin-mistral-24b-venice-edition:free
- Requires: `OPENROUTER_API_KEY` environment variable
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
OPENROUTER_API_KEY - OpenRouter AI API key from https://openrouter.ai/
MONGO_URI - MongoDB connection string
ADMIN_PASSWORD - Web panel admin password
```

### Userbot Configuration (via Web Panel /userbot)

The following credentials are stored in MongoDB and managed through the web interface:

```
API_ID - Telegram API ID from https://my.telegram.org/auth
API_HASH - Telegram API Hash from https://my.telegram.org/auth
PHONE_NUMBER - User account phone number (international format with +)
SESSION_STRING - Telegram session string (generated via session generator)
```

**⚠️ IMPORTANT SECURITY NOTES:**
- Never share your session string - it gives full access to your Telegram account
- Use a dedicated phone number/account for the userbot, not your personal account
- Userbot automation may violate Telegram ToS - use at your own risk
- Commercial use of userbots can result in account bans

### Static Assets

**File Storage**
- Local filesystem for media files
- `/media/free/` - Public content
- `/media/pay/` - Premium content
- `/public/` - CSS stylesheets for web interface