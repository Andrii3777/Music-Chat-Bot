import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import Header from "../components/Header";

const ProtectedPage = () => {
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.get("/auth/logout");
      localStorage.removeItem("accessToken");
      navigate("/home");
    } catch (err) {
      console.error(err);
      setError("Logout failed.");
      navigate("/home");
    }
  };

  return (
    <div className="container">
      <Header
        rightButtons={[
          {
            label: "Logout",
            onClick: handleLogout,
          },
        ]}
      />
      <div className="page-content">
        <div className="hero">
          <h1>Protected Page</h1>
          <h1>Music Chat-Bot</h1>
        </div>
      </div>
    </div>
  );
};

export default ProtectedPage;
