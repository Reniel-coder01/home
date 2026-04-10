"use client";

import { useEffect, useRef, useState } from "react";

const TOTAL_SLIDES = 6;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function DeckProgress() {
  const sectionsRef = useRef<HTMLElement[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".motion-section")
    );

    sectionsRef.current = sections;

    let frame = 0;

    const updateActiveSection = () => {
      const viewportHeight = window.innerHeight || 1;
      let nextIndex = 0;
      let bestScore = -1;

      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        const centerOffset =
          rect.top + rect.height / 2 - viewportHeight / 2;
        const score = 1 - clamp(Math.abs(centerOffset) / (viewportHeight * 0.9), 0, 1);

        if (score > bestScore) {
          bestScore = score;
          nextIndex = index;
        }
      });

      setActiveIndex(nextIndex);
    };

    const requestUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateActiveSection);
    };

    requestUpdate();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <div className="deck-progress">
      {Array.from({ length: TOTAL_SLIDES }).map((_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Go to slide ${index + 1}`}
          className={`deck-progress__dot ${
            index === activeIndex ? "is-active" : ""
          }`.trim()}
          onClick={() => {
            sectionsRef.current[index]?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        />
      ))}
    </div>
  );
}
