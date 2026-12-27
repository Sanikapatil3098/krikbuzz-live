
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageCircle, X, Send, LoaderCircle } from "lucide-react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import "./GlobalFanChat.css";

const getCurrentMatchId = (pathname) => {
  const match = pathname.match(/^\/matches\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : "demo";
};

const getWebSocketUrl = () => {
  const apiUrl = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/+$/, "");

  return apiUrl
    .replace(/\/api$/, "")
    .replace(/^http:/, "ws:")
    .replace(/^https:/, "wss:");
};

function GlobalFanChat() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();

  const matchId = getCurrentMatchId(location.pathname);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const socketRef = useRef(null);

  // Load previous messages and connect to match chat.
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !token) return;

    let active = true;

    const loadChat = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          `/matches/${encodeURIComponent(matchId)}/chat`
        );

        if (active) {
          setMessages(response.data.messages || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load chat."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadChat();

    const socket = new WebSocket(
      `${getWebSocketUrl()}/ws?matchId=${encodeURIComponent(matchId)}&since=0`
    );

    socketRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "chat" && data.message) {
          if (!active) return;

          setMessages((previous) => {
            const exists = previous.some(
              (item) => String(item._id) === String(data.message._id)
            );

            if (exists) return previous;

            return [...previous, data.message];
          });
        }
      } catch {
        // Ignore invalid WebSocket messages.
      }
    };

    socket.onerror = () => {
      if (active) {
        setError("Live chat connection unavailable.");
      }
    };

    return () => {
      active = false;
      socket.close();
      socketRef.current = null;
    };
  }, [isOpen, isAuthenticated, token, matchId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const text = message.trim();

    if (!text || sending) return;

    if (text.length > 500) {
      setError("Maximum 500 characters allowed.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await api.post(
        `/matches/${encodeURIComponent(matchId)}/chat`,
        { text }
      );

      const savedMessage = response.data.message;

      // Add immediately; WebSocket duplicate is prevented.
      setMessages((previous) => {
        const exists = previous.some(
          (item) => String(item._id) === String(savedMessage._id)
        );

        return exists ? previous : [...previous, savedMessage];
      });

      setMessage("");
    } catch (err) {
      const status = err.response?.status;

      if (status === 422) {
        setError("Your message was rejected by AI moderation.");
      } else if (status === 429) {
        setError("Chat limit reached. Wait a few seconds.");
      } else {
        setError(
          err.response?.data?.message || "Unable to send message."
        );
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="global-chat-toggle"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? "Close fan chat" : "Open fan chat"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={23} /> : <MessageCircle size={23} />}
        {!isOpen && <span>Fan Chat</span>}
      </button>

      {isOpen && (
        <section
          className="global-chat-panel"
          aria-label="Fan chat"
        >
          <header className="global-chat-header">
            <div>
              <strong>Fan Chat</strong>
              <small>
                {matchId === "demo" ? "India vs Australia" : `Match ${matchId}`}
              </small>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </header>

          {!isAuthenticated ? (
            <div className="global-chat-login">
              <MessageCircle size={36} />
              <h3>Join the conversation</h3>
              <p>Login to chat with cricket fans.</p>
              <button onClick={() => navigate("/login")}>
                Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="global-chat-messages" aria-live="polite">
                {loading ? (
                  <div className="chat-status">
                    <LoaderCircle className="chat-spinner" />
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="chat-status">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  messages.map((item) => (
                    <div
                      className={`chat-message ${
                        String(item.userId) === String(user?._id)
                          ? "own-message"
                          : ""
                      }`}
                      key={item._id}
                    >
                      <strong>{item.userName}</strong>
                      <p>{item.message}</p>
                      <time>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })
                          : ""}
                      </time>
                    </div>
                  ))
                )}

                <div ref={bottomRef} />
              </div>

              {error && (
                <p className="global-chat-error" role="alert">
                  {error}
                </p>
              )}

              <form
                className="global-chat-form"
                onSubmit={sendMessage}
              >
                <input
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Type your message..."
                  maxLength={500}
                  aria-label="Chat message"
                />

                <button
                  type="submit"
                  disabled={!message.trim() || sending}
                  aria-label="Send message"
                >
                  {sending ? (
                    <LoaderCircle className="chat-spinner" />
                  ) : (
                    <Send size={19} />
                  )}
                </button>
              </form>
            </>
          )}
        </section>
      )}
    </>
  );
}

export default GlobalFanChat;
