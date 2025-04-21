import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards } from "swiper/modules";
import Header from "../components/Header";
import "swiper/css";
import "swiper/css/effect-cards";
import "../css/HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const slides = [
    "chat.png",
    "tracks.png",
    "artists.png",
    "albums.png",
    "playlists.png",
  ];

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
        <h1 className="main-title">Discover New Music</h1>
        <p className="subtitle">
          Swipe to explore capabilities of our Music Chat-Bot
        </p>
        <Swiper
          effect={"cards"}
          grabCursor={true}
          modules={[EffectCards]}
          className="swiper"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className="image-container">
                <img
                  src={"/images/home_page_images/" + slide}
                  alt={`Slide ${index + 1}`}
                  className="swiper-image"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <footer className="footer">
        <div>
          Copyright © {currentYear}, Andrii Bibik, Code&nbsp;
          <span className="it-highlight">IT</span>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
