export const callClaude = async (messages, systemPrompt) => {
  const apiKey = process.env.REACT_APP_GROQ_KEY;

  console.log('API Key loaded:', apiKey ? 'YES' : 'NO - KEY MISSING');

  if (!apiKey) {
    throw new Error('No Groq API key found in .env');
  }

  const validMessages = messages
    .filter(m => m.content && String(m.content).trim() !== '')
    .map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content)
    }));

  if (validMessages.length === 0 || validMessages[0].role !== 'user') {
    validMessages.unshift({ role: 'user', content: 'Hello' });
  }

  const response = await fetch(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt || 'You are a helpful assistant.' },
          ...validMessages
        ],
        max_tokens: 1024,
        temperature: 0.9
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error('Groq API Error:', JSON.stringify(data, null, 2));
    throw new Error(`Groq API Error: ${response.status}`);
  }

  return data.choices[0].message.content;
};