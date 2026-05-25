const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3003;  // Changed to 3003

app.use(cors());
app.use(express.json());

// Cohere AI endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    const userMessage = messages && messages.length > 0 
      ? messages[messages.length - 1].content 
      : "Hello";
    
    console.log(`[${new Date().toISOString()}] Processing: ${userMessage}`);
    
    const apiKey = process.env.COHERE_API_KEY;
    
    // Call Cohere API
    const cohereResponse = await fetch('https://api.cohere.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'command-light',
        prompt: userMessage,
        max_tokens: 200,
        temperature: 0.7
      })
    });
    
    if (cohereResponse.ok) {
      const data = await cohereResponse.json();
      const aiResponse = data.generations?.[0]?.text;
      
      if (aiResponse && aiResponse.trim()) {
        console.log('? Cohere response successful!');
        return res.json({
          choices: [{ message: { content: aiResponse.trim() } }]
        });
      }
    }
    
    // Fallback response
    const fallbacks = [
      `That's interesting! Tell me more about "${userMessage}".`,
      `Great question about "${userMessage}"! Let me think about that.`,
      `I understand you're asking about "${userMessage}". How can I help further?`
    ];
    
    const randomFallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    
    res.json({
      choices: [{
        message: { 
          content: randomFallback
        }
      }]
    });
    
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ 
      error: error.message,
      choices: [{ message: { content: `Error: ${error.message}` } }]
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    port: PORT,
    cohere_key: process.env.COHERE_API_KEY ? 'Configured' : 'Missing',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`?? AI Chat Hub with Cohere`);
  console.log(`========================================`);
  console.log(`?? http://localhost:${PORT}`);
  console.log(`?? Cohere Key: ${process.env.COHERE_API_KEY ? '? Configured' : '? Missing'}`);
  console.log(`========================================\n`);
});
