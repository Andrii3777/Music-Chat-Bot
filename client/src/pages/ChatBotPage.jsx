/* eslint-disable react/prop-types */
import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import Header from "../components/Header";
import { io } from "socket.io-client";
import env from "../configs/config";
import "../css/ChatBot/ChatBotPage.css";
import "../css/ChatBot/MusicItem.css";
import "../css/ChatBot/ChatMessages.css";
import MusicItem from "../components/MusicItem";
import useMusicItemDrag from "../utils/useMusicItemDrag";

const MAX_MESSAGE_LENGTH = 100;

const ChatBotPage = () => {
  // State management
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [user, setUser] = useState("User");
  const [loading, setLoading] = useState(false);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  // Hooks and refs
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { scrollRefs, handleMouseDown, handleTouchStart } = useMusicItemDrag();

  // Socket connection lifecycle
  useEffect(() => {
    const newSocket = io(env.BASE_URL, {
      withCredentials: true,
    });

    const handleConnectError = (err) => {
      console.error("Socket connection error:", err.message);
      navigate("/auth");
    };

    const handleUserData = (userData) => {
      setUser(userData.email);
      inputRef.current?.focus();
    };

    const handleChatHistory = (history) => {
      setMessages(history);
      setIsLoadingHistory(false);
    };

    const handleResponse = (response) => {
      setMessages((prev) => [...prev, response]);
      setLoading(false);
      setIsWaitingForResponse(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    };

    newSocket.on("connect_error", handleConnectError);
    newSocket.on("userData", handleUserData);
    newSocket.on("chatHistory", handleChatHistory);
    newSocket.on("response", handleResponse);

    setSocket(newSocket);

    return () => {
      newSocket.off("connect_error", handleConnectError);
      newSocket.off("userData", handleUserData);
      newSocket.off("chatHistory", handleChatHistory);
      newSocket.off("response", handleResponse);
      newSocket.disconnect();
    };
  }, [navigate]);

  // Auto-scroll to bottom when messages update
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Message handling
  const handleSendMessage = useCallback(() => {
    if (!inputText.trim() || !socket || isWaitingForResponse) return;

    const userMessage = {
      text: inputText,
      sender: user,
      timestamp: new Date().toISOString(),
      isUser: true,
    };

    socket.emit("message", { text: inputText });
    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setLoading(true);
    setIsWaitingForResponse(true);
  }, [inputText, socket, isWaitingForResponse, user]);

  const handleInputChange = (e) => {
    if (e.target.value.length <= MAX_MESSAGE_LENGTH) {
      setInputText(e.target.value);
    }
  };

  // Handle Enter key press
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter") {
        handleSendMessage();
      }
    },
    [handleSendMessage],
  );

  // Logout handler
  const handleLogout = useCallback(async () => {
    try {
      await api.get("/auth/logout");
      socket?.disconnect();
      navigate("/home");
    } catch (err) {
      console.error(err);
      navigate("/home");
    }
  }, [socket, navigate]);

  // Component rendering
  const renderMusicItems = useCallback(
    (items, type, messageId) => (
      <div
        className="music-items-container"
        ref={(el) => (scrollRefs.current[messageId] = el)}
        onMouseDown={(e) => handleMouseDown(e, messageId)}
        onTouchStart={(e) => handleTouchStart(e, messageId)}
      >
        <div className="music-items-scroll">
          {items.map((item, index) => (
            <MusicItem key={`${messageId}-${index}`} item={item} type={type} />
          ))}
        </div>
      </div>
    ),
    [handleMouseDown, handleTouchStart, scrollRefs],
  );

  const renderChatContent = () => {
    if (isLoadingHistory) return <LoadingView />;
    if (messages.length === 0) return <EmptyChatView />;

    return (
      <>
        {messages.map((msg, idx) => (
          <MessageBubble
            key={msg.timestamp || idx}
            msg={msg}
            renderMusicItems={renderMusicItems}
          />
        ))}
        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </>
    );
  };

  return (
    <div className="chat-container">
      <Header rightButtons={[{ label: "Logout", onClick: handleLogout }]} />
      <div className="chat-content">
        <div className="chat-window">
          <div className="messages-container">{renderChatContent()}</div>
          <ChatInput
            inputText={inputText}
            handleInputChange={handleInputChange}
            handleKeyDown={handleKeyDown}
            handleSendMessage={handleSendMessage}
            isWaitingForResponse={isWaitingForResponse}
            inputRef={inputRef}
          />
        </div>
      </div>
    </div>
  );
};

// Extracted chat-bot components
const LoadingView = () => (
  <div className="empty-chat-content">
    <h3>Loading chat history...</h3>
  </div>
);

const EmptyChatView = () => (
  <div className="empty-chat-content">
    <h2>MUSIC BOT</h2>
    <p>Start chatting to get music recommendations</p>
  </div>
);

const MessageBubble = ({ msg, renderMusicItems }) => (
  <div className={`message-bubble ${msg.isUser ? "user" : "bot"}`}>
    <span className="message-sender">
      {msg.sender.includes("@") ? msg.sender.split("@")[0] : msg.sender}
    </span>
    <span className="message-text">{msg.text}</span>
    {msg.items && renderMusicItems(msg.items, msg.type, msg.timestamp)}
  </div>
);

const TypingIndicator = () => (
  <div className="message-bubble bot loading-indicator">
    <span className="message-sender">MusicBot</span>
    <span className="message-text">Typing...</span>
  </div>
);

const ChatInput = ({
  inputText,
  handleInputChange,
  handleKeyDown,
  handleSendMessage,
  isWaitingForResponse,
  inputRef,
}) => (
  <div className="input-area">
    <input
      type="text"
      value={inputText}
      onChange={handleInputChange}
      onKeyDown={handleKeyDown}
      placeholder={
        isWaitingForResponse
          ? "Wait for response..."
          : `Type your message... (${inputText.length}/${MAX_MESSAGE_LENGTH})`
      }
      className="message-input"
      disabled={isWaitingForResponse}
      ref={inputRef}
      maxLength={MAX_MESSAGE_LENGTH}
    />
    <button
      onClick={handleSendMessage}
      className="send-button"
      disabled={isWaitingForResponse || !inputText.trim()}
    >
      Send
    </button>
    <div className="character-counter">
      {inputText.length}/{MAX_MESSAGE_LENGTH}
    </div>
  </div>
);

export default ChatBotPage;
