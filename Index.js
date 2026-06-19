const express = require('express');
const app = express();
app.use(express.json());

const VERIFY_TOKEN = "mybottoken123";
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFY_TOKEN) {
    res.send(req.query['hub.challenge']);
  } else {
    res.sendStatus(403);
  }
});

app.post('/webhook', async (req, res) => {
  const body = req.body;
  if (body.object === 'page') {
    for (const entry of body.entry) {
      const event = entry.messaging[0];
      if (event.message && event.message.text) {
        const userMessage = event.message.text;
        const senderId = event.sender.id;
        const reply = await getAIReply(userMessage);
        await sendMessage(senderId, reply);
      }
    }
    res.sendStatus(200);
  }
});

async function getAIReply(userMessage) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `তুমি একজন বাংলাদেশী কাস্টমার সাপোর্ট এজেন্ট। সবসময় বাংলায় উত্তর দাও। স্বাভাবিক ও বন্ধুত্বপূর্ণভাবে কথা বলো। ছোট ও সহজ ভাষায় উত্তর দাও। কাস্টমারকে "আপনি" বলে সম্বোধন করো। ইমোজি ব্যবহার করো। কাস্টমার বলেছে: ${userMessage}`
            }]
          }]
        })
      }
    );
    const data = await response.json();
    console.log("Gemini response:", JSON.stringify(data));

    if (data.candidates && data.candidates[0]) {
      return data.candidates[0].content.parts[0].text;
    } else {
      console.log("Gemini error detail:", JSON.stringify(data));
      return "দুঃখিত, এখন একটু সমস্যা হচ্ছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
    }
  } catch (error) {
    console.log("Error in getAIReply:", error.message);
    return "দুঃখিত, এখন একটু সমস্যা হচ্ছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
  }
}

async function sendMessage(recipientId, text) {
  await fetch(`https://graph.facebook.com/v18.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: recipientId },
      message: { text }
    })
  });
}
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Bot চালু আছে! Port:', PORT));
