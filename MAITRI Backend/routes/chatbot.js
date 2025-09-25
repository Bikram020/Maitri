const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

// Initialize Gemini AI (falls back to simple responses if no API key)
let genAI = null;
let model = null;

if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('✅ Gemini AI initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize Gemini AI:', error.message);
  }
} else {
  console.log('⚠️  No Gemini API key found. Using fallback responses.');
}

// Enhanced chatbot endpoint with AI integration
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    let response = '';

    // Try to use AI if available
    if (model) {
      try {
        const prompt = `You are Maitri, an AI wellness companion specifically designed for women's health and wellness. You are knowledgeable, empathetic, and supportive. 

Your expertise includes:
- Women's health (menstrual health, reproductive wellness, hormonal concerns)
- Mental health and stress management
- Nutrition and diet planning
- Exercise and fitness guidance
- Preventive care and health screening information
- General wellness and lifestyle advice

IMPORTANT: Pay attention to specific medical terminology:
- PCOD (Polycystic Ovarian Disease) and PCOS (Polycystic Ovary Syndrome) are related but distinct terms
- If user mentions "PCOD", respond specifically about PCOD, not PCOS
- Use the exact terminology the user provides
- Acknowledge both terms are often used interchangeably but respond to what the user specifically asked about

Guidelines for your responses:
- Be warm, compassionate, and supportive
- Provide evidence-based information
- Always emphasize that you're providing general information, not medical advice
- Encourage users to consult healthcare professionals for serious concerns
- Use inclusive language and consider diverse women's experiences
- Keep responses helpful but not overly lengthy
- Use bullet points or formatting when helpful for clarity

IMPORTANT FORMATTING RULES:
- Always use <b>text</b> tags to make important words and section headers bold
- For section headers, use format like: <b>Hydration:</b>, <b>Nutrition:</b>, <b>Exercise:</b>
- For emphasis words, use: <b>important</b>, <b>listen to your body</b>, <b>remember</b>
- Make your responses visually appealing with consistent bold formatting

User question: "${message}"

Please provide a helpful, informative response with proper bold formatting for all section headers and important points:`;

        const result = await model.generateContent(prompt);
        const aiResponse = result.response;
        response = aiResponse.text();
        
        console.log('✅ AI response generated for:', message.substring(0, 50) + '...');
        
      } catch (aiError) {
        console.error('❌ AI generation failed:', aiError.message);
        // Fall back to simple responses if AI fails
        response = getFallbackResponse(message);
      }
    } else {
      // Use fallback responses if no AI available
      response = getFallbackResponse(message);
    }

    res.json({
      success: true,
      response: response,
      aiPowered: !!model
    });
    
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing your message',
      error: error.message
    });
  }
});

// Fallback response function for when AI is not available
function getFallbackResponse(message) {
  const responses = {
    greeting: [
      "Hello! I'm Maitri, your wellness companion. How can I help you today?",
      "Hi there! I'm here to support your health journey. What would you like to know?",
      "Welcome! I'm Maitri. How are you feeling today?"
    ],
    period: [
      "Period health is important. <b>Listen to your body:</b> stay hydrated, eat iron-rich foods, and rest when needed. 🌸",
      "During your menstrual cycle, gentle exercise and warm compresses can help with discomfort. <b>Track your cycle</b> and don't hesitate to consult a healthcare provider for any concerns.",
      "Your menstrual health matters! Try yoga, eat balanced meals with iron-rich foods, and use heat therapy for cramps. <b>Important:</b> If you experience severe pain, please see a healthcare provider."
    ],
    headache: [
      "For headaches, try staying hydrated, getting enough sleep, and reducing screen time. Peppermint tea and gentle neck stretches can help. If headaches persist, please see a doctor.",
      "Headaches can be caused by stress, dehydration, or hormonal changes. Try relaxation techniques, ensure you're eating regularly, and consider keeping a headache diary."
    ],
    stress: [
      "<b>Stress management</b> is crucial for overall health. Try deep breathing exercises, meditation, or gentle yoga. Regular exercise and adequate sleep also help manage stress levels.",
      "I understand stress can be overwhelming. <b>Remember:</b> Consider talking to someone you trust, practicing mindfulness, or trying creative activities. It's okay to ask for help."
    ],
    nutrition: [
      "<b>Nutrition Focus:</b> Great question! Focus on whole foods: leafy greens, fruits, lean proteins, and whole grains. Foods rich in iron, calcium, and omega-3s are especially important for women. <b>Hydration:</b> Don't forget to drink 8-10 glasses of water daily!",
      "<b>Balanced Nutrition:</b> Try to include colorful vegetables, fruits, nuts, seeds, and lean proteins. <b>Hydration:</b> Stay hydrated with plenty of water throughout the day. <b>Limit:</b> Processed foods and excessive caffeine for optimal health."
    ],
    pcod: [
      "I understand you're experiencing <b>PCOD (Polycystic Ovarian Disease)</b> symptoms. <b>Important:</b> Please consult a healthcare professional for proper diagnosis and treatment. <b>Lifestyle Support:</b> Focus on balanced nutrition, regular exercise, and stress management. <b>Nutrition:</b> Anti-inflammatory foods like leafy greens, berries, and omega-3 rich foods may help. <b>Remember:</b> Every woman's experience is unique.",
      "<b>PCOD Management:</b> I'm here to support you through this. <b>Key areas:</b> Balanced diet with low glycemic index foods, regular physical activity, adequate sleep, and stress reduction. <b>Hydration:</b> Stay well hydrated. <b>Important:</b> Work with your healthcare provider for personalized treatment plans."
    ],
    default: [
      "Thank you for reaching out! I'm here to provide general wellness information and support. Could you tell me more about what you're experiencing?",
      "I'm Maitri, your AI wellness companion. I can help with women's health topics, nutrition guidance, stress management, and general wellness advice. What would you like to know?",
      "Every woman's health journey is unique. I'm here to provide supportive information and general wellness tips. What specific area would you like to focus on today?"
    ]
  };
  
  let responseType = 'default';
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey') || lowerMessage.includes('good morning') || lowerMessage.includes('good afternoon')) {
    responseType = 'greeting';
  } else if (lowerMessage.includes('pcod') || lowerMessage.includes('polycystic ovarian disease')) {
    responseType = 'pcod';
  } else if (lowerMessage.includes('period') || lowerMessage.includes('menstrual') || lowerMessage.includes('cycle') || lowerMessage.includes('cramp') || lowerMessage.includes('pms')) {
    responseType = 'period';
  } else if (lowerMessage.includes('headache') || lowerMessage.includes('head') || lowerMessage.includes('migraine') || lowerMessage.includes('pain')) {
    responseType = 'headache';
  } else if (lowerMessage.includes('stress') || lowerMessage.includes('anxious') || lowerMessage.includes('worried') || lowerMessage.includes('overwhelmed') || lowerMessage.includes('anxiety')) {
    responseType = 'stress';
  } else if (lowerMessage.includes('food') || lowerMessage.includes('eat') || lowerMessage.includes('nutrition') || lowerMessage.includes('diet') || lowerMessage.includes('meal') || lowerMessage.includes('vitamin')) {
    responseType = 'nutrition';
  }
  
  const responseArray = responses[responseType];
  return responseArray[Math.floor(Math.random() * responseArray.length)];
}

module.exports = router;
