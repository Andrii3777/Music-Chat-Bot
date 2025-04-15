import { Server } from "socket.io";
import tokenService from "../services/token.service.js";
import cookie from "cookie";
import groqService from "../services/groq.service.js";
import spotifyService from "../services/spotify.service.js";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = cookie.parse(socket.handshake.headers.cookie || "");
      const accessToken = cookies?.accessToken;
      if (!accessToken) throw new Error("No access token provided");

      const accessTokenData = tokenService.validateAccessToken(accessToken);
      if (!accessTokenData) throw new Error("Invalid access token");

      socket.user = {
        id: accessTokenData.userId,
        email: accessTokenData.email,
      };

      next();
    } catch (err) {
      console.error("Socket authentication failed:", err.message);
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    console.log("🔌 New connection from:", socket.user.email);

    socket.emit("userData", {
      email: socket.user.email,
    });

    socket.on("message", async (message) => {
      console.log("📩 Message from", socket.user.email, ":", message.text);

      try {
        const musicRequest = await groqService.generateResponse(message.text);
        console.log("Parsed music request:", musicRequest);

        const { spotifyResults, responseText } =
          await handleMusicRequestType(musicRequest);

        const response = {
          text: responseText,
          sender: "MusicBot",
          timestamp: new Date().toISOString(),
          isBot: true,
          type: musicRequest.type,
          items: spotifyResults,
        };

        console.log("spotifyResults: ", spotifyResults);

        socket.emit("response", response);
      } catch (error) {
        console.error("Error processing message:", error);

        const errorResponse = {
          text: "Sorry, I'm having trouble finding music for you. Please try again later.",
          sender: "MusicBot",
          timestamp: new Date().toISOString(),
          isBot: true,
          error: error.message,
        };

        socket.emit("response", errorResponse);
      }
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected:", socket.user.email);
    });
  });

  return io;
};

const handleMusicRequestType = async (musicRequest) => {
  let spotifyResults = [];
  let responseText = "";

  switch (musicRequest.type) {
    case "TRACKS": {
      const trackQueries = musicRequest.items.map(
        (item) => `${item.name} ${item.artist}`,
      );
      spotifyResults = await spotifyService.searchTracks(trackQueries);
      responseText = "Here are some tracks you might like:";
      break;
    }

    case "ALBUMS": {
      const albumQueries = musicRequest.items.map(
        (item) => `${item.name} ${item.artist}`,
      );
      spotifyResults = await spotifyService.searchAlbums(albumQueries);
      responseText = "Recommended albums:";
      break;
    }

    case "ARTISTS": {
      const artistNames = musicRequest.items.map((item) => item.name);
      spotifyResults = await spotifyService.searchArtists(artistNames);
      responseText = "Artists you should check out:\n";
      break;
    }

    case "PLAYLISTS": {
      const playlistNames = musicRequest.items.map((item) => item.name);
      spotifyResults = await spotifyService.searchPlaylists(playlistNames);
      responseText = "Recommended playlists:";
      break;
    }

    default:
      throw new Error("Unknown music request type");
  }

  return { spotifyResults, responseText };
};

export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};
