const axios = require("axios")

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY

// Voice IDs — these are stable ElevenLabs voice IDs
// You can change VOICE_ID to any voice from your ElevenLabs account
const VOICE_ID = "EXAVITQu4vr4xnSDxMaL"  // Default: Sarah — clear and warm

const textToSpeech = async (text) => {
  try {
    const response = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        text,
        model_id: "eleven_multilingual_v2",  // Supports Indian languages
        voice_settings: {
          stability:        0.5,
          similarity_boost: 0.75,
          style:            0.5,
          use_speaker_boost: true
        }
      },
      {
        headers: {
          "xi-api-key":   ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          "Accept":       "audio/mpeg"
        },
        responseType: "arraybuffer"  // Get raw audio bytes
      }
    )

    // Convert audio buffer to base64
    const audioBase64 = Buffer.from(response.data).toString("base64")
    return audioBase64

  } catch (err) {
    console.error("ElevenLabs TTS error:", err.response?.data
      ? Buffer.from(err.response.data).toString()
      : err.message
    )
    return null
  }
}

module.exports = { textToSpeech }
