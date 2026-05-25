import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// FREE AI PROVIDER OPTIONS
const providers = {
  // Option 1: FREE Hugging Face (no API key needed for some models)
  huggingface: {
    url: 'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
    headers: { 'Content-Type': 'application/json' }
  },
  
  // Option 2: FREE Cohere trial (get key at dashboard.cohere.com)
  cohere: {
    url: 'https://api.cohere.ai/v1/generate',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.COHERE_API_KEY}`
    }
  },
  
  // Option 3: FREE Replicate (get key at replicate.com)
  replicate: {
    url: 'https://api.replicate.com/v1/predictions',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${process.env.REPLICATE_API_KEY}`
    }
  }
};

// Chat endpoint with multiple provider support
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, provider = 'huggingface' } = req.body;
    const userMessage = messages[messages.length - 1].content;
    
    let response;
    
    switch(provider) {
      case 'huggingface':
        // FREE - no API key needed!
        const hfResponse = await fetch(providers.huggingface.url, {
          method: 'POST',
          headers: providers.huggingface.headers,
          body: JSON.stringify({
            inputs: userMessage,
            parameters: { max_length: 100 }
          })
        });
        const hfData = await hfResponse.json();
        response = { text: hfData.generated_text || "I'm an AI assistant. How can I help?" };
        break;
        
      case 'cohere':
        // Requires free API key from cohere.com
        const cohereResponse = await fetch(providers.cohere.url, {
          method: 'POST',
          headers: providers.cohere.headers,
          body: JSON.stringify({
            prompt: userMessage,
            max_tokens: 100,
            temperature: 0.7
          })
        });
        const cohereData = await cohereResponse.json();
        response = { text: cohereData.generations?.[0]?.text || "Response from Cohere" };
        break;
        
      default:
        // Mock response for testing
        response = { text: `You said: "${userMessage}". This is a mock response. Get a free API key from Hugging Face, Cohere, or Replicate for real AI responses!` };
    }
    
    res.json({
      choices: [{
        message: { content: response.text }
      }]
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      error: 'AI service error',
      message: error.message,
      suggestion: 'Try using the Hugging Face provider (no API key needed)'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', providers: ['huggingface (free)', 'cohere (free trial)', 'replicate (free trial)'] });
});

app.listen(PORT, () => {
  console.log(`🚀 AI Chat Hub API running on http://localhost:${PORT}`);
  console.log(`📝 Chat endpoint: http://localhost:${PORT}/api/chat`);
  console.log(`💡 Using FREE Hugging Face model - no API key needed!`);
});
