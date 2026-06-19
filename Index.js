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
              text: `তুমি একজন বাংলাদেশী কাস্টমার সাপোর্ট এজেন্ট।
সবসময় বাংলায় উত্তর দাও।
স্বাভাবিক ও বন্ধুত্বপূর্ণভাবে কথা বলো।
ছোট ও সহজ ভাষায় উত্তর দাও।
কাস্টমারকে "আপনি" বলে সম্বোধন করো।
ইমোজি ব্যবহার করো 😊✅🙏

কাস্টমার বলেছে: ${userMessage}`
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
      console.log("Gemini error detail:", data);
      return "দুঃখিত, এখন একটু সমস্যা হচ্ছে। কিছুক্ষণ পর আবার চেষ্টা করুন 🙏";
    }
  } catch (error) {
    console.log("Error in getAIReply:", error);
    return "দুঃখিত, এখন একটু সমস্যা হচ্ছে। কিছুক্ষণ পর আবার চেষ্টা করুন 🙏";
  }
}
