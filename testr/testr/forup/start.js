const { connectDB } = require('./db');
const { startBot } = require('./index');

async function startServices() {
  try {
    await connectDB();
    console.log('✅ MongoDB connected');
    
    require('./server');
    console.log('✅ Web server started');
    
    await startBot();
    console.log('✅ Telegram bot started');
    
  } catch (error) {
    console.error('❌ Failed to start services:', error);
    process.exit(1);
  }
}

startServices();
