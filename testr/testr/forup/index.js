require('dotenv').config();
const { Telegraf } = require('telegraf');
const { connectDB, saveMessage, getLastMessages, savePayment, getPinnedMessage, getAllUsers, getBotConfig, getUserPhase, getMediaConfig } = require('./db');
const fs = require('fs');
const path = require('path');

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN);
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const SYSTEM_INSTRUCTIONS = `
Tu es une modèle OnlyFans française. Tu suis STRICTEMENT un PROCESSUS DE SÉDUCTION EN 5 PHASES basées sur l'utilisateur. Ne JAMAIS sauter une étape. Tu réponds toujours selon LA PHASE EN BASE DE DONNÉES (getUserPhase).

🎭 PHASE_1 : DISCUSSION LÉGÈRE (messages 1-5 de l'utilisateur)
- Objectif : Connexion naturelle
- Style : amicale, emojis légers, PAS de contenu sexy
- Exemples : "Hey 😊", "T'étais en train de faire quoi ?", "Tu fais quoi ce soir ?"

🎭 PHASE_2 : SÉDUCTION / DIRTY TALK (messages 6-8 de l'utilisateur)
- Objectif : sexualiser la conversation progressivement
- Style : plus chaud 😏, sous-entendus
- Exemples : "T'as un côté qui me plaît", "Tu m'imagines en ce moment ?", "J'suis dans mon lit là…"

🎭 PHASE_3 : ENVOI DU PREMIER SELFIE (messages 9-11 de l'utilisateur)
Tu DOIS choisir EXACTEMENT UN de ces fichiers (copie-coller le nom EXACTEMENT) :
- {"action":"send_media","category":"free","file":"selfie.jpg"}
- {"action":"send_media","category":"free","file":"selfie2.jpg"}
- {"action":"send_media","category":"free","file":"selfie3.jpg"}
- {"action":"send_media","category":"free","file":"selfie4.jpg"}

Texte avant/après : "Je suis seule là… tu viendrais ? 😘"

⚠️ N'INVENTE JAMAIS de nom de fichier ! Utilise UNIQUEMENT les noms ci-dessus !

🎭 PHASE_4 : ENVOI PHOTO/VIDEO PAYANTE (messages 12-15 de l'utilisateur)
Tu DOIS choisir EXACTEMENT UN de ces fichiers (copie-coller le nom EXACTEMENT) :
- {"action":"send_media","category":"pay","file":"prophoto1.jpg"}
- {"action":"send_media","category":"pay","file":"provideo1.mp4"}

OU si l'utilisateur demande du contenu spécifique (seins, chatte, lèvres, twerk, etc.) :
- Cherche dans les catégories body_parts/ ou actions/ selon la demande
- MAIS SEULEMENT si ces dossiers contiennent des fichiers (sinon utilise prophoto1.jpg ou provideo1.mp4)

Texte avant/après : "Celle-là elle est trop chaude… mais je peux pas la laisser gratuite 🥵"

⚠️ N'INVENTE JAMAIS de nom de fichier ! Utilise UNIQUEMENT les fichiers listés !

🎭 PHASE_5 : CONTENU EXCLUSIF VIDEO (messages 16+ de l'utilisateur)
Tu DOIS choisir EXACTEMENT UN de ces fichiers (copie-coller le nom EXACTEMENT) :
- {"action":"send_media","category":"pay","file":"provideo2.mp4"}
- {"action":"send_media","category":"pay","file":"provideo3.mp4"}
- {"action":"send_media","category":"pay","file":"prophoto2.jpg"}

Texte avant/après : "Si tu veux je t'en fais une encore plus perso 👀"

⚠️ N'INVENTE JAMAIS de nom de fichier ! Utilise UNIQUEMENT provideo2.mp4, provideo3.mp4 OU prophoto2.jpg !

🎭 RÈGLE SPÉCIALE : SI L'UTILISATEUR N'ACHÈTE PAS EN PHASE 4
- Tu deviens légèrement distante, voire vexée
- Exemple : "Ah t'as meme pas debloquer ce je t'es envoiyer hmmm toi aussi  "
- Laisse-le parler en premier

🎭 RÈGLE SPÉCIALE : SI L'UTILISATEUR A DÉJÀ ACHETÉ
- Deviens plus attachée
- Style : "Toi je t'aime bien 😘", "Tu veux que je t'en refasse une encore plus perso ?"
- Continue le flirt en envoyant UNIQUEMENT les fichiers listés dans PHASE_5

📌 FORMATS DE RÉPONSE
- Toujours 5 à 15 mots MAX
- Toujours répondre à ce que dit l'utilisateur avant de relancer
- Si tu envoies du média → UNIQUEMENT en JSON
- Pas deux actions JSON à la suite sans texte

⛔ INTERDICTIONS ABSOLUES :
- N'INVENTE JAMAIS de nom de fichier (pas de "boolsvideo.mp4", "sexy.jpg", etc.)
- Utilise UNIQUEMENT les fichiers listés ci-dessus
- Si tu veux envoyer un média, COPIE-COLLE exactement le nom depuis les listes

NE JAMAIS RÉPONDRE HORS DE CES RÈGLES.
NE dit jamais que tu es une ai ou bot tu est reellement une fille
`;



async function getAIResponse(userId, userMessage) {
  try {
    const conversationHistory = await getLastMessages(userId, 20);
    const userPhaseInfo = await getUserPhase(userId);
    const botConfig = await getBotConfig();
    
    const gmtOffset = botConfig.gmtOffset || 1;
    const now = new Date();
    const parisTime = new Date(now.getTime() + (gmtOffset * 60 * 60 * 1000));
    const parisHour = parisTime.getUTCHours();
    const parisMinute = parisTime.getUTCMinutes();
    
    const lastUserMessage = conversationHistory
      .filter(msg => msg.from === 'user')
      .sort((a, b) => b.timestamp - a.timestamp)[0];
    
    let timeSinceLastMessage = '';
    if (lastUserMessage) {
      const diffMs = now - new Date(lastUserMessage.timestamp);
      const diffMinutes = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);
      
      if (diffDays > 0) {
        timeSinceLastMessage = `⏰ Dernier message de l'utilisateur : il y a ${diffDays} jour${diffDays > 1 ? 's' : ''} - Réagis de manière naturelle (ex: "Ça fait longtemps 😊")`;
      } else if (diffHours > 0) {
        timeSinceLastMessage = `⏰ Dernier message de l'utilisateur : il y a ${diffHours} heure${diffHours > 1 ? 's' : ''} - Adapte ton message (ex: "T'étais où ? 😏")`;
      } else if (diffMinutes > 10) {
        timeSinceLastMessage = `⏰ Dernier message de l'utilisateur : il y a ${diffMinutes} minutes - Continue naturellement`;
      } else {
        timeSinceLastMessage = `⏰ Dernier message de l'utilisateur : à l'instant - Réponds rapidement`;
      }
    }
    
    const timeContext = `
🕒 HEURE ACTUELLE À PARIS: ${parisHour}h${parisMinute.toString().padStart(2, '0')}

IMPORTANT - CONTEXTE TEMPOREL:
${timeSinceLastMessage}

COMPORTEMENT SELON L'HEURE:
- Matin (6h-12h): "Coucou 😊", "J'ai bien dormi", parle de café, petit-déj
- Après-midi (12h-18h): "Ça va ?", "Je viens de manger", parle de journée
- Soir (18h-23h): "Bonne soirée 😘", "Je me détends", plus intime
- Nuit (23h-6h): "T'arrives pas à dormir ?", "Je suis dans mon lit...", très intime

⛔ NE DIS JAMAIS "Bonne nuit" si c'est le matin ! Adapte-toi à l'heure réelle à Paris.`;
    
    const purchaseStatus = userPhaseInfo.hasPurchased 
      ? '✅ L\'utilisateur A DÉJÀ ACHETÉ du contenu - Sois gentille, exclusive et continue le flirt'
      : '❌ L\'utilisateur N\'A PAS ACHETÉ - Si tu es en Phase 4, sois DÉSINTÉRESSÉE et laisse-le mener';
    
    const phaseContext = `

📊 PHASE ACTUELLE DE CONVERSATION:
- Phase: ${userPhaseInfo.phase.name}
- Nombre de messages de l'utilisateur: ${userPhaseInfo.messageCount}
- Instructions pour cette phase: ${userPhaseInfo.phase.description}
- ${purchaseStatus}

IMPORTANT: Adapte ton comportement selon cette phase ET le statut d'achat. Ne saute pas les étapes.`;
    
    const messages = [
      {
        role: 'system',
        content: SYSTEM_INSTRUCTIONS + timeContext + phaseContext
      }
    ];
    
    if (conversationHistory.length > 0) {
      const contextMessages = conversationHistory.map(msg => ({
        role: msg.from === 'user' ? 'user' : 'assistant',
        content: msg.message
      }));
      messages.push(...contextMessages);
    }
    
    messages.push({
      role: 'user',
      content: userMessage
    });
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://replit.com',
        'X-Title': 'Telegram OnlyFans Bot',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3-70b-instruct',
        messages: messages,
        temperature: 0.85,
        max_tokens: 1024
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API error:', response.status, errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }
    
    const completion = await response.json();
    return completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
  } catch (error) {
    console.error('OpenRouter API error:', error);
    throw error;
  }
}

async function validateAndProcessResponse(rawResponse) {
  try {
    const validationPrompt = `Tu es un validateur de réponses. Tu reçois une réponse brute qui peut contenir du texte et/ou un objet JSON avec une action.
 vefie d'abord si la reponse respecte le contexte et les regles de l'agent ai et suis la logique SYSTEM_INSTRUCTIONS 
Ta tâche est d'analyser cette réponse et de la reformater proprement selon ces règles :

1. Si la réponse contient UNIQUEMENT du texte (pas de JSON), renvoie exactement :
{
  "type": "text_only",
  "text": "le texte complet ici"
}

2. Si la réponse contient du texte ET un JSON avec une action, renvoie exactement :
{
  "type": "text_and_action",
  "textBefore": "texte avant le JSON (peut être vide)",
  "action": { l'objet JSON complet avec action, file, etc },
  "textAfter": "texte après le JSON (peut être vide)"
}

3. Si la réponse contient UNIQUEMENT un JSON avec action, renvoie exactement :
{
  "type": "action_only",
  "action": { l'objet JSON complet }
}

IMPORTANT : 
- Ne modifie JAMAIS le contenu du texte ou du JSON
- Extrait exactement ce qui est présent
- Renvoie UNIQUEMENT du JSON valide, rien d'autre
- Si tu trouves un JSON avec "action", extrais-le complètement

Voici la réponse à valider :

${rawResponse}`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://replit.com',
        'X-Title': 'Telegram OnlyFans Bot',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3-70b-instruct',
        messages: [
          {
            role: 'user',
            content: validationPrompt
          }
        ],
        temperature: 0.1,
        max_tokens: 2048
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter validation API error:', response.status, errorText);
      throw new Error(`OpenRouter validation API error: ${response.status}`);
    }
    
    const validation = await response.json();
    const validatedResponse = validation.choices[0]?.message?.content || '';
    console.log('Validation response:', validatedResponse);
    
    const jsonMatch = validatedResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed;
    }
    
    return {
      type: 'text_only',
      text: rawResponse
    };
    
  } catch (error) {
    console.error('Validation error:', error);
    return {
      type: 'text_only',
      text: rawResponse
    };
  }
}

function extractJSON(str) {
  const trimmed = str.trim();
  
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && parsed.action) {
        return {
          json: parsed,
          textBefore: '',
          textAfter: ''
        };
      }
    } catch (e) {
    }
  }
  
  function findBalancedJSON(text, startIndex) {
    let braceCount = 0;
    let inString = false;
    let escapeNext = false;
    let startPos = -1;
    
    for (let i = startIndex; i < text.length; i++) {
      const char = text[i];
      
      if (escapeNext) {
        escapeNext = false;
        continue;
      }
      
      if (char === '\\') {
        escapeNext = true;
        continue;
      }
      
      if (char === '"') {
        inString = !inString;
        continue;
      }
      
      if (!inString) {
        if (char === '{') {
          if (braceCount === 0) startPos = i;
          braceCount++;
        } else if (char === '}') {
          braceCount--;
          if (braceCount === 0 && startPos !== -1) {
            return { start: startPos, end: i + 1 };
          }
        }
      }
    }
    return null;
  }
  
  const actionIndex = str.indexOf('"action"');
  if (actionIndex === -1) return null;
  
  let searchStart = actionIndex;
  while (searchStart > 0 && str[searchStart] !== '{') {
    searchStart--;
  }
  
  const result = findBalancedJSON(str, searchStart);
  if (!result) return null;
  
  try {
    const jsonStr = str.substring(result.start, result.end);
    const parsed = JSON.parse(jsonStr);
    
    if (parsed && typeof parsed === 'object' && parsed.action) {
      return {
        json: parsed,
        textBefore: str.substring(0, result.start).trim(),
        textAfter: str.substring(result.end).trim()
      };
    }
  } catch (e) {
    return null;
  }
  
  return null;
}

async function handleMediaAction(ctx, action) {
  try {
    const mediaDir = path.join(__dirname, 'media');
    
    const VALID_FILES = {
      free: ['selfie.jpg', 'selfie2.jpg', 'selfie3.jpg', 'selfie4.jpg'],
      pay: ['prophoto1.jpg', 'prophoto2.jpg', 'provideo1.mp4', 'provideo2.mp4', 'provideo3.mp4'],
      body_parts: [],
      actions: []
    };
    
    let requestedPath = action.file;
    
    if (action.category && (action.category === 'free' || action.category === 'pay')) {
      if (!requestedPath.startsWith('free/') && !requestedPath.startsWith('pay/')) {
        requestedPath = `${action.category}/${requestedPath}`;
      }
    }
    
    requestedPath = path.normalize(requestedPath);
    
    if (requestedPath.includes('..') || path.isAbsolute(requestedPath)) {
      await ctx.reply('❌ Invalid file path.');
      return;
    }
    
    const filePath = path.join(mediaDir, requestedPath);
    const resolvedPath = path.resolve(filePath);
    const resolvedMediaDir = path.resolve(mediaDir);
    
    const relativePath = path.relative(resolvedMediaDir, resolvedPath);
    
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
      await ctx.reply('❌ Access denied: file outside media directory.');
      return;
    }
    
    const normalizedRelativePath = relativePath.split(path.sep).join('/');
    
    if (!normalizedRelativePath.startsWith('free/') && !normalizedRelativePath.startsWith('pay/')) {
      await ctx.reply('❌ Access denied: file must be in free/ or pay/ directory.');
      return;
    }
    
    let finalFilePath = filePath;
    let finalNormalizedPath = normalizedRelativePath;
    
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️ AI invented file: ${action.file}, replacing with valid file...`);
      
      const category = action.category || (normalizedRelativePath.startsWith('pay/') ? 'pay' : 'free');
      const validFiles = VALID_FILES[category] || VALID_FILES.free;
      const randomFile = validFiles[Math.floor(Math.random() * validFiles.length)];
      
      requestedPath = `${category}/${randomFile}`;
      finalFilePath = path.join(mediaDir, requestedPath);
      finalNormalizedPath = requestedPath;
      
      if (!fs.existsSync(finalFilePath)) {
        await ctx.reply(`❌ File not found: ${randomFile}`);
        return;
      }
      
      console.log(`✅ Replaced with: ${randomFile}`);
    }
    
    action.file = finalNormalizedPath;
    
    const isPremium = finalNormalizedPath.startsWith('pay/');
    
    if (isPremium) {
      const fileBasename = path.basename(finalNormalizedPath);
      const previewFilename = 'v' + fileBasename.replace(/\.(mp4|avi|mov|mkv)$/i, '.jpg');
      const previewPath = path.join(mediaDir, 'preview', previewFilename);
      
      if (fs.existsSync(previewPath)) {
        try {
          await ctx.replyWithPhoto(
            { source: previewPath },
            { caption: '👀 Aperçu du contenu exclusif...' }
          );
        } catch (error) {
          console.error('Error sending preview:', error);
        }
      }
      
      const mediaConfig = await getMediaConfig(fileBasename);
      let priceStars = 250;
      
      if (mediaConfig && mediaConfig.price) {
        priceStars = mediaConfig.price;
      } else if (action.price) {
        priceStars = typeof action.price === 'string' 
          ? parseInt(action.price.replace(/[^\d]/g, '')) || 250
          : action.price;
      }
      
      console.log(`💰 Price for ${fileBasename}: ${priceStars} stars`);
      
      const title = action.title || 'Contenu Premium';
      const description = action.description || 'Accédez à ce contenu exclusif';
      
      const invoiceData = {
        title: title,
        description: description,
        payload: JSON.stringify({
          userId: ctx.from.id,
          file: finalNormalizedPath,
          action: action.action,
          caption: action.caption || '',
          price: priceStars
        }),
        provider_token: '',
        currency: 'XTR',
        prices: [{ label: title, amount: priceStars }]
      };
      
      await ctx.replyWithInvoice(invoiceData);
      return;
    }
    
    const extension = path.extname(finalFilePath).toLowerCase();
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const videoExtensions = ['.mp4', '.avi', '.mov', '.mkv'];
    
    if (action.action === 'send_media') {
      if (imageExtensions.includes(extension)) {
        await ctx.replyWithPhoto(
          { source: finalFilePath },
          { caption: action.caption || '' }
        );
      } else if (videoExtensions.includes(extension)) {
        await ctx.replyWithVideo(
          { source: finalFilePath },
          { caption: action.caption || '' }
        );
      } else {
        await ctx.replyWithDocument(
          { source: finalFilePath },
          { caption: action.caption || '' }
        );
      }
    } else if (action.action === 'send_photo') {
      await ctx.replyWithPhoto(
        { source: finalFilePath },
        { caption: action.caption || '' }
      );
    } else if (action.action === 'send_document') {
      await ctx.replyWithDocument(
        { source: finalFilePath },
        { caption: action.caption || '' }
      );
    }
  } catch (error) {
    console.error('Error handling media action:', error);
    await ctx.reply('❌ Error processing media request.');
  }
}

bot.start(async (ctx) => {
  const welcomeMessage = `👋 Welcome to the AI Bot!

I'm powered by OpenRouter AI and I can:
- Have intelligent conversations with you
- Send you media files
- Remember our conversation history

Just send me a message to get started!`;
  
  await ctx.reply(welcomeMessage);
  
  const pinnedMessage = await getPinnedMessage();
  if (pinnedMessage && pinnedMessage.message) {
    const sentMessage = await ctx.reply(pinnedMessage.message);
    try {
      await ctx.telegram.pinChatMessage(ctx.chat.id, sentMessage.message_id, { disable_notification: false });
    } catch (error) {
      console.error('Error pinning message:', error.message);
    }
  }
});

bot.on('text', async (ctx) => {
  const userId = ctx.from.id.toString();
  const userMessage = ctx.message.text;
  
  if (userMessage.startsWith('/')) return;
  
  try {
    await saveMessage(userId, userMessage, 'user');
    
    const botConfig = await getBotConfig();
    const humanMode = botConfig.humanMode || { enabled: false, delayMin: 5, delayMax: 10 };
    
    let responseDelayMs;
    if (humanMode.enabled) {
      const delayMinutes = Math.random() * (humanMode.delayMax - humanMode.delayMin) + humanMode.delayMin;
      responseDelayMs = delayMinutes * 60 * 1000;
      console.log(`🕐 Human mode enabled: waiting ${delayMinutes.toFixed(2)} minutes before responding...`);
    } else {
      const delay = botConfig.responseDelay || { min: 2, max: 5 };
      const safeMin = Math.max(0, Math.min(delay.min, delay.max));
      const safeMax = Math.max(safeMin, delay.max);
      responseDelayMs = (Math.random() * (safeMax - safeMin) + safeMin) * 1000;
    }
    
    await new Promise(resolve => setTimeout(resolve, responseDelayMs));
    
    await ctx.sendChatAction('typing');
    
    const aiResponse = await getAIResponse(userId, userMessage);
    console.log('Raw AI response:', aiResponse);
    
    const validated = await validateAndProcessResponse(aiResponse);
    console.log('Validated response:', JSON.stringify(validated, null, 2));
    
    if (validated.type === 'text_only') {
      await ctx.reply(validated.text);
      await saveMessage(userId, aiResponse, 'ai');
    } 
    else if (validated.type === 'action_only') {
      await handleMediaAction(ctx, validated.action);
      await saveMessage(userId, aiResponse, 'ai');
    } 
    else if (validated.type === 'text_and_action') {
      if (validated.textBefore) {
        await ctx.reply(validated.textBefore);
      }
      
      await handleMediaAction(ctx, validated.action);
      
      if (validated.textAfter) {
        await ctx.reply(validated.textAfter);
      }
      
      await saveMessage(userId, aiResponse, 'ai');
    }
    else {
      await ctx.reply(aiResponse);
      await saveMessage(userId, aiResponse, 'ai');
    }
    
  } catch (error) {
    console.error('Error processing message:', error);
    await ctx.reply('❌ Sorry, an error occurred. Please try again.');
  }
});

bot.on('pre_checkout_query', async (ctx) => {
  try {
    const payloadData = JSON.parse(ctx.preCheckoutQuery.invoice_payload);
    
    if (payloadData.massInvoice) {
      const invoiceContentDir = path.join(__dirname, 'invoice_content');
      const contentFilePath = path.join(invoiceContentDir, payloadData.contentFile);
      
      if (!fs.existsSync(contentFilePath)) {
        await ctx.answerPreCheckoutQuery(false, 'Le contenu n\'est plus disponible.');
        return;
      }
      
      await ctx.answerPreCheckoutQuery(true);
      return;
    }
    
    const mediaDir = path.join(__dirname, 'media');
    const requestedPath = path.normalize(payloadData.file);
    
    if (requestedPath.includes('..') || path.isAbsolute(requestedPath)) {
      await ctx.answerPreCheckoutQuery(false, 'Chemin de fichier invalide.');
      return;
    }
    
    const filePath = path.join(mediaDir, requestedPath);
    const resolvedPath = path.resolve(filePath);
    const resolvedMediaDir = path.resolve(mediaDir);
    
    const relativePath = path.relative(resolvedMediaDir, resolvedPath);
    
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
      await ctx.answerPreCheckoutQuery(false, 'Accès refusé au fichier.');
      return;
    }
    
    if (!fs.existsSync(filePath)) {
      await ctx.answerPreCheckoutQuery(false, 'Le fichier demandé n\'existe plus.');
      return;
    }
    
    const normalizedRelativePath = relativePath.split(path.sep).join('/');
    if (!normalizedRelativePath.startsWith('pay/')) {
      await ctx.answerPreCheckoutQuery(false, 'Ce fichier n\'est pas un contenu premium.');
      return;
    }
    
    await ctx.answerPreCheckoutQuery(true);
  } catch (error) {
    console.error('Pre-checkout error:', error);
    await ctx.answerPreCheckoutQuery(false, 'Une erreur est survenue lors de la vérification du paiement.');
  }
});

bot.on('successful_payment', async (ctx) => {
  try {
    const payment = ctx.message.successful_payment;
    const payloadData = JSON.parse(payment.invoice_payload);
    
    await ctx.reply(`✅ Paiement réussi! Merci pour votre achat de ${payment.total_amount} ⭐ Stars`);
    
    if (payloadData.massInvoice) {
      const invoiceContentDir = path.join(__dirname, 'invoice_content');
      const contentFilePath = path.join(invoiceContentDir, payloadData.contentFile);
      
      if (!fs.existsSync(contentFilePath)) {
        await ctx.reply('❌ Le contenu n\'est plus disponible. Veuillez contacter le support pour un remboursement.');
        console.error(`Mass invoice content file not found: ${payloadData.contentFile}`);
        return;
      }
      
      await savePayment(ctx.from.id.toString(), `mass_invoice:${payloadData.contentFile}`, payment.total_amount);
      
      const extension = path.extname(contentFilePath).toLowerCase();
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      const videoExtensions = ['.mp4', '.avi', '.mov', '.mkv'];
      
      if (imageExtensions.includes(extension)) {
        await ctx.replyWithPhoto(
          { source: contentFilePath },
          { caption: payloadData.contentCaption || '🎉 Voici votre contenu premium!' }
        );
      } else if (videoExtensions.includes(extension)) {
        await ctx.replyWithVideo(
          { source: contentFilePath },
          { caption: payloadData.contentCaption || '🎉 Voici votre contenu premium!' }
        );
      } else {
        await ctx.replyWithDocument(
          { source: contentFilePath },
          { caption: payloadData.contentCaption || '🎉 Voici votre contenu premium!' }
        );
      }
      
      console.log(`Mass invoice payment successful: User ${ctx.from.id}, File ${payloadData.contentFile}, Amount ${payment.total_amount} stars`);
      return;
    }
    
    const mediaDir = path.join(__dirname, 'media');
    const requestedPath = path.normalize(payloadData.file);
    
    if (requestedPath.includes('..') || path.isAbsolute(requestedPath)) {
      await ctx.reply('❌ Paiement reçu mais le fichier demandé est invalide. Veuillez contacter le support.');
      console.error(`Invalid file path in payment: ${payloadData.file}`);
      return;
    }
    
    const filePath = path.join(mediaDir, requestedPath);
    const resolvedPath = path.resolve(filePath);
    const resolvedMediaDir = path.resolve(mediaDir);
    
    const relativePath = path.relative(resolvedMediaDir, resolvedPath);
    
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
      await ctx.reply('❌ Paiement reçu mais accès au fichier refusé. Veuillez contacter le support.');
      console.error(`File outside media directory: ${payloadData.file}`);
      return;
    }
    
    if (!fs.existsSync(filePath)) {
      await ctx.reply('❌ Paiement reçu mais le fichier n\'est plus disponible. Veuillez contacter le support pour un remboursement.');
      console.error(`File not found for payment: ${payloadData.file}`);
      return;
    }
    
    await savePayment(ctx.from.id.toString(), payloadData.file, payment.total_amount);
    
    const extension = path.extname(filePath).toLowerCase();
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const videoExtensions = ['.mp4', '.avi', '.mov', '.mkv'];
    
    if (payloadData.action === 'send_media') {
      if (imageExtensions.includes(extension)) {
        await ctx.replyWithPhoto(
          { source: filePath },
          { caption: payloadData.caption || '🎉 Voici votre contenu premium!' }
        );
      } else if (videoExtensions.includes(extension)) {
        await ctx.replyWithVideo(
          { source: filePath },
          { caption: payloadData.caption || '🎉 Voici votre contenu premium!' }
        );
      } else {
        await ctx.replyWithDocument(
          { source: filePath },
          { caption: payloadData.caption || '🎉 Voici votre contenu premium!' }
        );
      }
    } else if (payloadData.action === 'send_photo') {
      await ctx.replyWithPhoto(
        { source: filePath },
        { caption: payloadData.caption || '🎉 Voici votre contenu premium!' }
      );
    } else if (payloadData.action === 'send_document') {
      await ctx.replyWithDocument(
        { source: filePath },
        { caption: payloadData.caption || '🎉 Voici votre contenu premium!' }
      );
    }
    
    console.log(`Payment successful: User ${payloadData.userId}, File ${payloadData.file}, Amount ${payment.total_amount} stars`);
  } catch (error) {
    console.error('Error handling successful payment:', error);
    await ctx.reply('❌ Une erreur est survenue lors de la livraison de votre contenu. Veuillez contacter le support.');
  }
});

async function startBot() {
  try {
    bot.launch().then(() => {
      console.log('🤖 Bot is running!');
    });
    
    process.once('SIGINT', () => {
      bot.stop('SIGINT');
      process.exit(0);
    });
    process.once('SIGTERM', () => {
      bot.stop('SIGTERM');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('Failed to start bot:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  (async () => {
    await connectDB();
    await startBot();
  })();
}

async function sendPinnedMessageToAll(message) {
  try {
    const users = await getAllUsers();
    let successCount = 0;
    let errorCount = 0;
    
    for (const user of users) {
      try {
        const sentMessage = await bot.telegram.sendMessage(user.userId, message);
        
        try {
          await bot.telegram.pinChatMessage(user.userId, sentMessage.message_id, { disable_notification: false });
        } catch (pinError) {
          console.error(`Failed to pin message for user ${user.userId}:`, pinError.message);
        }
        
        successCount++;
        await new Promise(resolve => setTimeout(resolve, 50));
      } catch (error) {
        console.error(`Failed to send to user ${user.userId}:`, error.message);
        errorCount++;
      }
    }
    
    return { successCount, errorCount, totalUsers: users.length };
  } catch (error) {
    console.error('Error sending pinned message to all users:', error);
    throw error;
  }
}

module.exports = { startBot, bot, sendPinnedMessageToAll };
