"use client";

import { useEffect } from "react";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function PageMotion() {
  useEffect(() => {
    document.body.classList.add("page-motion-ready");

    const root = document.documentElement;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".motion-section")
    );

    sections.forEach((section) => {
      section.classList.add("is-mounted");

      const staggerItems = Array.from(
        section.querySelectorAll<HTMLElement>("[data-stagger]")
      );

      staggerItems.forEach((item, index) => {
        item.style.setProperty("--stagger-index", String(index));
      });
    });

    let frame = 0;

    const updateSectionMetrics = () => {
      const viewportHeight = window.innerHeight || 1;
      let currentIndex = 0;
      let bestScore = -1;

      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        const centerOffset =
          rect.top + rect.height / 2 - viewportHeight / 2;
        const progress = 1 - clamp(Math.abs(centerOffset) / (viewportHeight * 0.92), 0, 1);
        const travel = clamp(
          (viewportHeight - rect.top) / (rect.height + viewportHeight),
          0,
          1
        );

        section.style.setProperty("--section-progress", progress.toFixed(4));
        section.style.setProperty("--section-travel", travel.toFixed(4));
        section.style.setProperty(
          "--section-tilt",
          `${((travel - 0.5) * 10).toFixed(3)}deg`
        );

        if (progress > bestScore) {
          bestScore = progress;
          currentIndex = index;
        }
      });

      sections.forEach((section, index) => {
        section.classList.toggle("is-current", index === currentIndex);
      });

      root.style.setProperty("--active-slide", String(currentIndex + 1));
    };

    const requestMetricUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateSectionMetrics);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const section = entry.target as HTMLElement;

          if (entry.isIntersecting) {
            section.classList.add("is-active");
          } else {
            section.classList.remove("is-active");
          }

          if (entry.intersectionRatio > 0.18) {
            section.classList.add("is-visible");
          }
        });
      },
      {
        threshold: [0.08, 0.18, 0.42, 0.7],
        rootMargin: "-6% 0px -10% 0px",
      }
    );

    sections.forEach((section) => observer.observe(section));
    requestMetricUpdate();
    window.addEventListener("scroll", requestMetricUpdate, { passive: true });
    window.addEventListener("resize", requestMetricUpdate);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", requestMetricUpdate);
      window.removeEventListener("resize", requestMetricUpdate);
      document.body.classList.remove("page-motion-ready");
    };
  }, []);

  return null;
}
