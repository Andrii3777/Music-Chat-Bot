import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import Header from "../components/Header";
import "../css/AuthPage.css";
import GoogleIcon from "../components/GoogleIcon";
import env from "../configs/config";

const AuthPage = () => {
  const [email, setEmail] = useState("andriibibik37@gmail.com");
  const [password, setPassword] = useState("Password123");
  const [error, setError] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();

  const handleReturnToHome = () => {
    navigate("/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    try {
      const endpoint = isLoginMode ? "/auth/login" : "/auth/signup";
      await api.post(endpoint, { email, password });

      if (isLoginMode) {
        navigate("/chatbot");
      } else {
        setSuccessMessage("Please check your email to verify your account.");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Request failed. Try again.");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const res = await api.get("/auth/google/url");
      const googleUrl = res.data.url;
      const popup = window.open(googleUrl, "_blank", "width=500,height=600");

      window.addEventListener("message", (event) => {
        console.log("event.origin: ", event.origin);
        if (event.origin !== env.BASE_URL) return;
        const { accessToken } = event.data;
        console.log("accessToken: ", accessToken);
        if (accessToken) {
          popup?.close();
          navigate("/chatbot");
        }
      });
    } catch (err) {
      console.error("Google login failed", err);
    }
  };

  return (
    <div className="container">
      <Header
        rightButtons={[
          { label: "Return to Home", onClick: handleReturnToHome },
        ]}
      />
      <div className="page-content">
        <div className="form-container">
          <h2>{isLoginMode ? "Login" : "Sign Up"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password:</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="error">{error}</p>}

            <button type="submit" className="btn btn-primary">
              {isLoginMode ? "Login" : "Sign Up"}
            </button>
          </form>

          {successMessage && <p className="success">{successMessage}</p>}

          <div className="divider">
            <span className="divider-text">or</span>
          </div>

          <button className="btn btn-ghost" onClick={handleGoogleLogin}>
            <GoogleIcon />
            Continue with Google
          </button>

          <p className="text-center">
            {isLoginMode
              ? "Don't have an account?"
              : "Already have an account?"}{" "}
            <button
              className="text-link"
              onClick={() => setIsLoginMode((prev) => !prev)}
            >
              {isLoginMode ? "Sign up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
