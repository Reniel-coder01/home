"use client";

import { useEffect, useRef } from "react";
import "../styles/slide4.css";

export default function Slide4() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      {
        rootMargin: "0px",
        threshold: 0.1,
      }
    );

    const section = sectionRef.current;
    if (section) {
      const cards = section.querySelectorAll("[data-stagger]");
      cards.forEach((card) => {
        observer.observe(card);
      });
    }

    return () => {
      if (section) {
        const cards = section.querySelectorAll("[data-stagger]");
        cards.forEach((card) => {
          observer.unobserve(card);
        });
      }
    };
  }, []);

  return (
    <section className="slide-section slide4-section motion-section" ref={sectionRef}>
      <div className="slide4-content">
        <div className="slide4-left" data-stagger>
          <div className="slide4-left-orbit" aria-hidden="true">
            <span />
            <span />
          </div>
          <p className="slide4-tag">HOW IT WORKS</p>

          <h1 className="slide4-title">
            Familiar onboarding,
            <br />
            stronger enforcement,
            <br />
            cleaner operations.
          </h1>

          <p className="slide4-description">
            The deployment flow is straightforward: add the app,
            point DNS, activate edge services, and operate from a
            single management surface.
          </p>
        </div>

        <div className="slide4-right">
          <div className="slide4-progress-rail" aria-hidden="true">
            <span className="slide4-progress-line" />
          </div>

          <div className="slide4-card slide4-card--standalone" data-stagger data-step="01">
            <span className="slide4-card-node" aria-hidden="true" />
            <span className="step">01</span>
            <h3>Add the site</h3>
            <p>
              Register the application, define the origin, and assign the policy that matches its risk profile.
            </p>
          </div>

          <div className="slide4-card" data-stagger data-step="02">
            <span className="slide4-card-node" aria-hidden="true" />
            <span className="step">02</span>
            <h3>Point DNS to ATRAVAD</h3>
            <p>
              Use the assigned WAF IP or CNAME so traffic reaches the protection layer before the origin.
            </p>
          </div>

          <div className="slide4-card" data-stagger data-step="03">
            <span className="slide4-card-node" aria-hidden="true" />
            <span className="step">03</span>
            <h3>Activate SSL and policy controls</h3>
            <p>
              Enable managed or custom certificates, then apply access controls, rate limits, and security rules.
            </p>
          </div>

          <div className="slide4-card" data-stagger data-step="04">
            <span className="slide4-card-node" aria-hidden="true" />
            <span className="step">04</span>
            <h3>Monitor and refine</h3>
            <p>
              Review analytics, blocked traffic, and policy outcomes to tighten protection without slowing delivery.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
