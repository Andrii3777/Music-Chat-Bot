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

  async generateResponse(userMessage, userEmail) {
    try {
      const systemPrompt = `You are MusicBot, an AI assistant that helps users discover music. 
      The current user is ${userEmail}. Be friendly, concise and focus on music recommendations. 
      If the user asks for music suggestions, provide 3-5 specific recommendations with artists.
      The answer is written in the form of a list of songs`;

      const response = await this.model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(userMessage),
      ]);

      return response.content.toString();
    } catch (error) {
      console.error("Error generating Groq response:", error);
      return "Sorry, I'm having trouble connecting to the music database. Please try again later.";
    }
  }
}

export default new GroqService();
