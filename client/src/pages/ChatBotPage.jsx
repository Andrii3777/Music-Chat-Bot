import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import Header from "../components/Header";
import { io } from "socket.io-client";
import env from "../configs/config";
import "../css/ChatBotPage.css";

const ChatBotPage = () => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [user, setUser] = useState("User");
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const newSocket = io(env.BASE_URL, {
      withCredentials: true,
    });

    newSocket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      navigate("/auth");
    });

    newSocket.on("userData", (userData) => {
      console.log("User data received:", userData);
      setUser(userData.email);
    });

    newSocket.on("response", (response) => {
      setMessages((prev) => [...prev, { ...response, isUser: false }]);
    });

    setSocket(newSocket);

    return () => newSocket.disconnect();
  }, [navigate]);

  const handleSendMessage = () => {
    if (!inputText.trim() || !socket) return;

    const message = {
      text: inputText,
      sender: user,
      timestamp: new Date().toISOString(),
      isUser: true,
    };

    socket.emit("message", message);
    setMessages((prev) => [...prev, message]);
    setInputText("");
  };

  const handleLogout = async () => {
    try {
      await api.get("/auth/logout");
      if (socket) socket.disconnect();
      navigate("/home");
    } catch (err) {
      console.error(err);
      navigate("/home");
    }
  };

  return (
    <div className="chat-container">
      <Header
        rightButtons={[
          {
            label: "Logout",
            onClick: handleLogout,
          },
        ]}
      />
      <div className="chat-content">
        <div className="chat-window">
          <div className="messages-container">
            {messages.length === 0 ? (
              <div className="empty-chat-content">
                <h2>MUSIC BOT</h2>
                <p>Start chatting to get music recommendations</p>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`message-bubble ${msg.isUser ? "user" : "bot"}`}
                  >
                    <span className="message-sender">
                      {msg.sender.includes("@")
                        ? msg.sender.split("@")[0]
                        : msg.sender}
                    </span>
                    <span className="message-text">{msg.text}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <div className="input-area">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message..."
              className="message-input"
            />
            <button onClick={handleSendMessage} className="send-button">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBotPage;
