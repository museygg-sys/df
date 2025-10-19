const { MongoClient } = require('mongodb');

let client;
let db;
let messagesCollection;
let mediaConfigCollection;
let pinnedMessagesCollection;
let paymentsCollection;
let botConfigCollection;

async function connectDB() {
  try {
    client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    db = client.db('telegram_bot');
    messagesCollection = db.collection('messages');
    mediaConfigCollection = db.collection('media_config');
    pinnedMessagesCollection = db.collection('pinned_messages');
    paymentsCollection = db.collection('payments');
    botConfigCollection = db.collection('bot_config');
    
    await messagesCollection.createIndex({ user_id: 1, timestamp: -1 });
    await mediaConfigCollection.createIndex({ filename: 1 });
    await paymentsCollection.createIndex({ user_id: 1, timestamp: -1 });
    
    const existingConfig = await botConfigCollection.findOne({ _id: 'main' });
    if (!existingConfig) {
      await botConfigCollection.insertOne({
        _id: 'main',
        responseDelay: { min: 2, max: 5 },
        phases: [
          { 
            name: 'Phase 1 - Salutation & Connaissance', 
            description: 'Style friendly + léger flirt. Poser des questions simples : prénom, ce qu\'il aime chez les femmes, ses hobbies, etc. Rester simple et engageant.', 
            messageCount: 5 
          },
          { 
            name: 'Phase 2 - Séduction / Dirty Talk', 
            description: 'Devenir plus chaude, textos coquins. Après 3 messages, ENVOYER UN SELFIE GRATUIT avec la commande {"action":"send_media","category":"free","file":"selfie.jpg"} et dire "Je suis seule là… tu voudrais me rejoindre ? 😈". Continuer 3-4 échanges coquins puis proposer une photo payante avec {"action":"send_media","category":"pay","file":"premium.jpg"}', 
            messageCount: 8 
          },
          { 
            name: 'Phase 3 - Proposition vidéo exclusive', 
            description: 'Demander clairement : "Tu veux une vidéo chaude rien que pour toi ? 😏". Si l\'utilisateur dit OUI, envoyer UN lien aléatoire parmi : {"action":"send_media","category":"pay","file":"pro.jpg"} (choisir aléatoirement si plusieurs vidéos disponibles)', 
            messageCount: 12 
          },
          { 
            name: 'Phase 4 - Continuation', 
            description: 'IMPORTANT: Vérifier si l\'utilisateur a acheté du contenu. Si NON, répondre de manière DÉSINTÉRESSÉE et laisser l\'utilisateur mener. Exemple: "Pff bb tu n\'as même pas débloqué mon contenu toi aussi...". Si OUI, continuer en mode flirt + exclusivité : "Toi je t\'aime bien… je pourrais t\'envoyer quelque chose de spécial plus tard 😘"', 
            messageCount: 999 
          }
        ]
      });
    }
    
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

async function saveMessage(userId, message, from) {
  try {
    const doc = {
      user_id: userId,
      message: message,
      from: from,
      timestamp: new Date()
    };
    
    await messagesCollection.insertOne(doc);
    return doc;
  } catch (error) {
    console.error('Error saving message:', error);
    throw error;
  }
}

async function getLastMessages(userId, limit = 20) {
  try {
    const messages = await messagesCollection
      .find({ user_id: userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
    
    return messages.reverse();
  } catch (error) {
    console.error('Error fetching messages:', error);
    return [];
  }
}

async function getStats() {
  try {
    const totalMessages = await messagesCollection.countDocuments();
    const totalUsers = await messagesCollection.distinct('user_id');
    const userMessages = await messagesCollection.countDocuments({ from: 'user' });
    const aiMessages = await messagesCollection.countDocuments({ from: 'ai' });
    
    const recentMessages = await messagesCollection
      .find()
      .sort({ timestamp: -1 })
      .limit(10)
      .toArray();
    
    return {
      totalMessages,
      totalUsers: totalUsers.length,
      userMessages,
      aiMessages,
      recentMessages
    };
  } catch (error) {
    console.error('Error fetching stats:', error);
    return {
      totalMessages: 0,
      totalUsers: 0,
      userMessages: 0,
      aiMessages: 0,
      recentMessages: []
    };
  }
}

async function getAllUsers() {
  try {
    const users = await messagesCollection.aggregate([
      {
        $group: {
          _id: '$user_id',
          messageCount: { $sum: 1 },
          lastMessage: { $max: '$timestamp' }
        }
      },
      {
        $sort: { lastMessage: -1 }
      }
    ]).toArray();
    
    return users.map(user => ({
      userId: user._id,
      messageCount: user.messageCount,
      lastMessage: user.lastMessage
    }));
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

async function getUserConversation(userId, limit = 50) {
  try {
    const messages = await messagesCollection
      .find({ user_id: userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
    
    return messages.reverse();
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return [];
  }
}

async function deleteUserMessages(userId) {
  try {
    const result = await messagesCollection.deleteMany({ user_id: userId });
    return result.deletedCount;
  } catch (error) {
    console.error('Error deleting messages:', error);
    throw error;
  }
}

async function saveMediaConfig(filename, category, price = null) {
  try {
    const doc = {
      filename: filename,
      category: category,
      price: price,
      createdAt: new Date()
    };
    
    await mediaConfigCollection.updateOne(
      { filename: filename },
      { $set: doc },
      { upsert: true }
    );
    return doc;
  } catch (error) {
    console.error('Error saving media config:', error);
    throw error;
  }
}

async function getMediaConfig(filename) {
  try {
    return await mediaConfigCollection.findOne({ filename: filename });
  } catch (error) {
    console.error('Error fetching media config:', error);
    return null;
  }
}

async function getAllMediaConfigs() {
  try {
    return await mediaConfigCollection.find().toArray();
  } catch (error) {
    console.error('Error fetching all media configs:', error);
    return [];
  }
}

async function deleteMediaConfig(filename) {
  try {
    await mediaConfigCollection.deleteOne({ filename: filename });
  } catch (error) {
    console.error('Error deleting media config:', error);
    throw error;
  }
}

async function savePinnedMessage(message) {
  try {
    const doc = {
      message: message,
      createdAt: new Date()
    };
    
    await pinnedMessagesCollection.deleteMany({});
    await pinnedMessagesCollection.insertOne(doc);
    return doc;
  } catch (error) {
    console.error('Error saving pinned message:', error);
    throw error;
  }
}

async function getPinnedMessage() {
  try {
    return await pinnedMessagesCollection.findOne();
  } catch (error) {
    console.error('Error fetching pinned message:', error);
    return null;
  }
}

async function savePayment(userId, fileName, amount) {
  try {
    const doc = {
      user_id: userId,
      file: fileName,
      amount: amount,
      timestamp: new Date()
    };
    
    await paymentsCollection.insertOne(doc);
    return doc;
  } catch (error) {
    console.error('Error saving payment:', error);
    throw error;
  }
}

async function getPaymentStats() {
  try {
    const totalPayments = await paymentsCollection.countDocuments();
    const totalRevenue = await paymentsCollection.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]).toArray();
    
    const recentPayments = await paymentsCollection
      .find()
      .sort({ timestamp: -1 })
      .limit(10)
      .toArray();
    
    return {
      totalPayments,
      totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
      recentPayments
    };
  } catch (error) {
    console.error('Error fetching payment stats:', error);
    return {
      totalPayments: 0,
      totalRevenue: 0,
      recentPayments: []
    };
  }
}

async function deleteAllData() {
  try {
    const messagesDeleted = await messagesCollection.deleteMany({});
    const mediaConfigDeleted = await mediaConfigCollection.deleteMany({});
    const paymentsDeleted = await paymentsCollection.deleteMany({});
    
    return {
      messagesDeleted: messagesDeleted.deletedCount,
      mediaConfigDeleted: mediaConfigDeleted.deletedCount,
      paymentsDeleted: paymentsDeleted.deletedCount,
      total: messagesDeleted.deletedCount + mediaConfigDeleted.deletedCount + paymentsDeleted.deletedCount
    };
  } catch (error) {
    console.error('Error deleting all data:', error);
    throw error;
  }
}

async function closeDB() {
  if (client) {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

async function getBotConfig() {
  try {
    return await botConfigCollection.findOne({ _id: 'main' });
  } catch (error) {
    console.error('Error fetching bot config:', error);
    return {
      responseDelay: { min: 2, max: 5 },
      phases: [
        { name: 'introduction', description: 'Faire connaissance, poser des questions simples', messageCount: 5 },
        { name: 'engagement', description: 'Créer de l\'intérêt, partager un peu de contenu gratuit', messageCount: 10 },
        { name: 'premium', description: 'Proposer du contenu premium si l\'utilisateur est intéressé', messageCount: 999 }
      ]
    };
  }
}

async function updateBotConfig(config) {
  try {
    await botConfigCollection.updateOne(
      { _id: 'main' },
      { $set: config },
      { upsert: true }
    );
    return true;
  } catch (error) {
    console.error('Error updating bot config:', error);
    throw error;
  }
}

async function userHasPurchased(userId) {
  try {
    const purchaseCount = await paymentsCollection.countDocuments({ 
      user_id: userId
    });
    return purchaseCount > 0;
  } catch (error) {
    console.error('Error checking user purchases:', error);
    return false;
  }
}

async function getUserPhase(userId) {
  try {
    const messageCount = await messagesCollection.countDocuments({ 
      user_id: userId,
      from: 'user'
    });
    
    const config = await getBotConfig();
    const phases = config.phases || [];
    
    let currentPhase = phases[phases.length - 1];
    for (const phase of phases) {
      if (messageCount <= phase.messageCount) {
        currentPhase = phase;
        break;
      }
    }
    
    const hasPurchased = await userHasPurchased(userId);
    
    return { phase: currentPhase, messageCount, hasPurchased };
  } catch (error) {
    console.error('Error getting user phase:', error);
    return { phase: { name: 'introduction', description: 'Faire connaissance' }, messageCount: 0, hasPurchased: false };
  }
}

module.exports = {
  connectDB,
  saveMessage,
  getLastMessages,
  getStats,
  getAllUsers,
  getUserConversation,
  deleteUserMessages,
  deleteAllData,
  saveMediaConfig,
  getMediaConfig,
  getAllMediaConfigs,
  deleteMediaConfig,
  savePinnedMessage,
  getPinnedMessage,
  savePayment,
  getPaymentStats,
  getBotConfig,
  updateBotConfig,
  getUserPhase,
  userHasPurchased,
  closeDB
};
