import { Server } from "socket.io";
import cookie from "cookie";
import tokenService from "../services/token.service.js";
import groqService from "../services/groq.service.js";
import spotifyService from "../services/spotify.service.js";
import { MusicRequestType } from "../configs/music-request-types.js";
import chatService from "../services/chat.service.js";
import messageService from "../services/message.service.js";

let io;
const MAX_MESSAGE_LENGTH = 100;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  // Socket middleware for authentication
  io.use(async (socket, next) => {
    try {
      const cookies = cookie.parse(socket.handshake.headers.cookie || "");
      const accessToken = cookies?.accessToken;

      if (!accessToken) {
        throw new Error("No access token provided");
      }

      const accessTokenData = tokenService.validateAccessToken(accessToken);
      if (!accessTokenData) {
        throw new Error("Invalid access token");
      }

      socket.user = {
        id: accessTokenData.id,
        email: accessTokenData.email,
      };

      next();
    } catch (err) {
      console.error("Socket authentication failed:", err.message);
      next(new Error("Authentication failed"));
    }
  });

  // Main socket connection handler
  io.on("connection", async (socket) => {
    console.log("🔌 New connection from:", socket.user.email);

    let chat;
    try {
      // Initialize or retrieve user's chat
      chat = await chatService.getOrCreateChat(socket.user.id);

      // Load and send chat history
      const history = await messageService.getAllChatMessages(chat.id);
      socket.emit("chatHistory", formatChatHistory(history, socket.user.email));
    } catch (err) {
      console.error("Chat initialization error:", err);
    }

    // Send user data to client
    socket.emit("userData", { email: socket.user.email });

    // Message event handler
    socket.on("message", async (message) => {
      try {
        if (!message.text || message.text.length > MAX_MESSAGE_LENGTH) {
          throw new Error(
            message.text
              ? `Message exceeds ${MAX_MESSAGE_LENGTH} characters`
              : "Empty message",
          );
        }

        const previousContext = await messageService.getLastContext(chat.id);
        const musicRequest = await groqService.genMusicRecs(
          message.text,
          previousContext,
        );
        const { spotifyResults, responseText } =
          await handleMusicRequestType(musicRequest);

        console.log("spotifyResults: ", spotifyResults);

        const newContext = await groqService.generateContextSummary(
          previousContext,
          message.text,
          musicRequest,
        );

        const response = {
          text: responseText,
          sender: "MusicBot",
          timestamp: new Date().toISOString(),
          isUser: false,
          type: musicRequest.type,
          items: spotifyResults,
        };

        if (chat) {
          await messageService.saveMessage({
            chatId: chat.id,
            userMessage: message.text,
            botMessage: {
              aiResponse: musicRequest.items,
              text: responseText,
              type: musicRequest.type,
              spotifyResults,
            },
            context: newContext,
          });
        }

        socket.emit("response", response);
      } catch (error) {
        console.error("Error processing message:", error);

        const errorResponse = {
          text: error.message.includes("characters")
            ? error.message
            : "Sorry, I'm having trouble finding music for you. Please try again later.",
          sender: "MusicBot",
          timestamp: new Date().toISOString(),
          isUser: false,
        };

        if (chat) {
          await messageService.saveMessage({
            chatId: chat.id,
            userMessage: message.text,
            botMessage: { text: errorResponse.text },
            context: null,
          });
        }

        socket.emit("response", errorResponse);
      }
    });

    // Cleanup on disconnect
    socket.on("disconnect", () => {
      console.log("❌ Disconnected:", socket.user.email);
    });
  });

  return io;
};

/**
 * Formats chat history by combining user and bot messages in chronological order
 */
const formatChatHistory = (messages, userEmail) => {
  return messages
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .flatMap((msg) => {
      const result = [];
      if (msg.user_message) {
        result.push({
          text: msg.user_message,
          sender: userEmail,
          timestamp: msg.created_at,
          isUser: true,
        });
      }
      if (msg.bot_message) {
        result.push({
          text: msg.bot_message.text,
          sender: "MusicBot",
          timestamp: msg.created_at,
          isUser: false,
          type: msg.bot_message.type,
          items: msg.bot_message.spotifyResults,
        });
      }
      return result;
    });
};

/**
 * Handles different types of music requests and returns formatted results
 */
const handleMusicRequestType = async (musicRequest) => {
  let spotifyResults = [];
  let responseText = "";

  switch (musicRequest.type) {
    case MusicRequestType.TRACKS:
      spotifyResults = await spotifyService.searchTracks(
        musicRequest.items.map((item) => `${item.name} ${item.artist}`),
      );
      responseText = "Here are some tracks you might like:";
      break;

    case MusicRequestType.ALBUMS:
      spotifyResults = await spotifyService.searchAlbums(
        musicRequest.items.map((item) => `${item.name} ${item.artist}`),
      );
      responseText = "Recommended albums:";
      break;

    case MusicRequestType.ARTISTS:
      spotifyResults = await spotifyService.searchArtists(
        musicRequest.items.map((item) => item.name),
      );
      responseText = "Artists you should check out:";
      break;

    case MusicRequestType.PLAYLISTS:
      spotifyResults = await spotifyService.searchPlaylists(
        musicRequest.items.map((item) => item.name),
      );
      responseText = "Recommended playlists:";
      break;

    default:
      throw new Error("Unknown music request type");
  }

  return { spotifyResults, responseText };
};

export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};
