const { connectDB } = require('./db');
const { startBot } = require('./index');
const { startPaymentBot } = require('./payment-bot');

async function startServices() {
  try {
    await connectDB();
    console.log('✅ MongoDB connected');
    
    require('./server');
    console.log('✅ Web server started');
    
    // Démarrer les 2 bots en parallèle
    await Promise.all([
      startBot(),
      startPaymentBot()
    ]);
    
    console.log('\n✅ All services started!');
    console.log('📱 Userbot: Gère les conversations naturelles');
    console.log('💳 Payment Bot: Gère les paiements Telegram Stars');
    
  } catch (error) {
    console.error('❌ Failed to start services:', error);
    process.exit(1);
  }
}

startServices();
