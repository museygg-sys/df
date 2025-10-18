# Telegram Bot with Groq AI and MongoDB

A Telegram bot that bridges users with Groq AI, stores conversation history in MongoDB, and handles media delivery.

## Features

- **Intelligent Conversations**: Powered by Groq AI (llama-3.1-70b-versatile)
- **Conversation History**: Stores and retrieves last 20 messages for context
- **Media Handling**: 
  - Free media from `media/free/` directory
  - Premium content requests from `media/pay/` directory
- **JSON Command Processing**: AI can send structured commands for media delivery

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
- `BOT_TOKEN`: Your Telegram Bot Token (get from @BotFather)
- `MONGO_URI`: Your MongoDB connection URI
- `GROQ_API_KEY`: Your Groq API key (get from console.groq.com)

3. Run the bot:
```bash
npm start
```

## Project Structure

```
├── index.js           # Main bot logic
├── db.js             # MongoDB connection and operations
├── package.json      # Dependencies
├── .env.example      # Environment variables template
├── media/
│   ├── free/        # Free media files
│   └── pay/         # Premium media files
```

## How It Works

1. User sends a message to the bot
2. Message is saved to MongoDB
3. Bot retrieves last 20 messages for context
4. Request sent to Groq AI with conversation history
5. AI responds in plain text or JSON command format
6. Bot processes response and sends to user
7. AI response saved to MongoDB

## AI Response Formats

**Plain Text:**
```
Hello! How can I help you today?
```

**JSON Command (Photo):**
```json
{
  "action": "send_photo",
  "file": "free/welcome.jpg",
  "caption": "Welcome! 🎁"
}
```

**JSON Command (Document):**
```json
{
  "action": "send_document",
  "file": "pay/guide.pdf",
  "price": "10€",
  "message": "This is premium content. Would you like to purchase?"
}
```

## Media Rules

- `media/free/` - Files sent freely to users
- `media/pay/` - Premium content (currently shows price request, no actual payment)

## Requirements

- Node.js 20+
- MongoDB database
- Telegram Bot Token
- Groq API Key
