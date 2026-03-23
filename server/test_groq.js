require("dotenv").config();
const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
(async () => {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: "user", content: "Say hello" }],
      model: "llama3-8b-8192",
    });
    console.log("SUCCESS:", chatCompletion.choices[0].message.content);
  } catch (err) {
    console.error("GROQ ERROR_LOG:", err.message);
  }
})();
