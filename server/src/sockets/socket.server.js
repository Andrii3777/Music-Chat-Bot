import { Server } from "socket.io";
import tokenService from "../services/token.service.js";
import cookie from "cookie";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  // Authentication middleware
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

      // Attach user data to socket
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

    socket.on("message", (message) => {
      console.log("📩 Message from", socket.user.email, ":", message.text);

      const response = {
        text: `Hi, ${socket.user.email}, I received your message: "${message.text}"`,
        sender: "MusicBot",
        timestamp: new Date().toISOString(),
        isBot: true,
      };

      socket.emit("response", response);
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected:", socket.user.email);
    });
  });

  return io;
};
