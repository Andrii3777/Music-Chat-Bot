import { useRef } from "react";

const useMusicItemDrag = () => {
  const scrollRefs = useRef({});

  const handleMouseDown = (e, messageId) => {
    const slider = scrollRefs.current[messageId];
    if (!slider) return;

    const startX = e.pageX - slider.offsetLeft;
    const scrollLeft = slider.scrollLeft;

    const handleMouseMove = (e) => {
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 2;
      slider.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleTouchStart = (e, messageId) => {
    const slider = scrollRefs.current[messageId];
    if (!slider) return;

    const startX = e.touches[0].pageX - slider.offsetLeft;
    const scrollLeft = slider.scrollLeft;

    const handleTouchMove = (e) => {
      const x = e.touches[0].pageX - slider.offsetLeft;
      const walk = (x - startX) * 2;
      slider.scrollLeft = scrollLeft - walk;
    };

    const handleTouchEnd = () => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };

    document.addEventListener("touchmove", handleTouchMove);
    document.addEventListener("touchend", handleTouchEnd);
  };

  return {
    scrollRefs,
    handleMouseDown,
    handleTouchStart,
  };
};

export default useMusicItemDrag;
