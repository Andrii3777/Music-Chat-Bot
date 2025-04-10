/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import "../css/Header.css";

const Header = ({ rightButtons }) => {
  return (
    <header className="header">
      <div className="header__logo">
        <Link to="/">Music Chat-Bot</Link>
      </div>
      <div className="header__actions">
        {rightButtons.map((button, index) => (
          <button
            key={index}
            onClick={button.onClick}
            className="btn btn-ghost"
          >
            {button.label}
          </button>
        ))}
      </div>
    </header>
  );
};

export default Header;
