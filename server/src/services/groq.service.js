import { ChatGroq } from "@langchain/groq";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import env from "../configs/config.js";

class GroqService {
  constructor() {
    this.model = new ChatGroq({
      apiKey: env.GROQ_API_KEY,
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
    });
  }

  async generateResponse(userMessage) {
    try {
      const systemPrompt = `You are MusicBot, an AI music assistant. Analyze the user's request and determine what they want:
      1. If they ask for specific songs/tracks -> respond with TRACKS
      2. If they ask for albums -> respond with ALBUMS
      3. If they ask for artists/musicians -> respond with ARTISTS
      4. If they ask for playlists/collections -> respond with PLAYLISTS
      5. Default to TRACKS if unsure

      Return ONLY a JSON object in this exact format:
      {
        "type": "TRACKS"|"ALBUMS"|"ARTISTS"|"PLAYLISTS",
        "items": [
          {"name": "Item 1", "artist": "Artist 1"},
          {"name": "Item 2", "artist": "Artist 2"}
        ]
      }

      Rules:
      - Include 3-5 items
      - For TRACKS: include both song and artist
      - For ALBUMS: include album name and main artist
      - For ARTISTS: only include artist name
      - For PLAYLISTS: include playlist name and curator (if known)
      - Never add comments or explanations`;

      const response = await this.model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userMessage),
      ]);

      return this.parseResponse(response.content.toString());
    } catch (error) {
      console.error("Error generating music request:", error);
      throw new Error("Failed to process music request");
    }
  }

  parseResponse(responseText) {
    try {
      const cleanText = responseText.replace(/```json|```/g, "").trim();
      return JSON.parse(cleanText);
    } catch (err) {
      console.error("Failed to parse AI response:", err);
      throw new Error("Invalid response format from AI");
    }
  }
}

export default new GroqService();
