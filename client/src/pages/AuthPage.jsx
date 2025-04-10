import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import Header from "../components/Header";
import "../css/FormStyles.css";
import env from "../configs/config";

const AuthPage = () => {
  const [email, setEmail] = useState("john.doe@example.com");
  const [password, setPassword] = useState("Password123");
  const [error, setError] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true);

  const navigate = useNavigate();

  const handleReturnToHome = () => {
    navigate("/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const endpoint = isLoginMode ? "/auth/login" : "/auth/signup";
      const response = await api.post(endpoint, { email, password });
      localStorage.setItem("accessToken", response.data.accessToken);
      navigate("/protected");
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
          localStorage.setItem("accessToken", accessToken);
          popup?.close();
          navigate("/protected");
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

          <div className="divider">
            <span className="divider-text">or</span>
          </div>

          <button className="btn btn-ghost" onClick={handleGoogleLogin}>
            <svg
              className="google-icon"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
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
