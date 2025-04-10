import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import "../css/HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="container">
      <Header
        rightButtons={[
          {
            label: "Login / Signup",
            onClick: () => navigate("/auth"),
          },
        ]}
      />
      <div className="page-content">
        <div className="hero">
          <h1>Home Page</h1>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
