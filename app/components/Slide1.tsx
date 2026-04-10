"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import shieldImage from "../Imgs/shield.png";
import logo from "../Imgs/logo.png";
import ParticleBrainCanvas from "./ParticleBrainCanvas";
import "../styles/slide1.css";

const features = [
  ["TI", "Threat Inspection", "Requests + responses"],
  ["SSL", "SSL Handling", "Auto or custom certs"],
  ["NET", "Traffic Controls", "Geo, IP, rate, bots"],
  ["OBS", "Observability", "Logs, trends, attack views"],
] as const;

const stats = [
  ["24/7", "managed monitoring"],
  ["OWASP", "CRS-backed protection"],
  ["TLS", "certificate operations"],
] as const;

export default function Slide1() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionPreference = () => setReduceMotion(media.matches);

    handleMotionPreference();
    media.addEventListener("change", handleMotionPreference);

    return () => {
      media.removeEventListener("change", handleMotionPreference);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="slide-section slide1-section motion-section">
      <div className="section-shell slide1-shell">
        <nav className="slide1-nav">
          <div className="slide1-nav-logo-group">
            <Image
              src={logo}
              alt="ATRAVA logo"
              width={40}
              height={40}
              className="slide1-nav-logo"
            />
            <div className="slide1-nav-text">
              <h1>ATRAVA Defense</h1>
              <p>Managed WAF-as-a-Service</p>
            </div>
          </div>

          <div className="slide1-nav-actions">
            <button className="button-subtle">Sign in</button>
            <button className="button-outline">Protect a site</button>
          </div>
        </nav>

        <div className={`slide1-hero reveal ${isVisible ? "is-visible" : ""}`}>
          <div className="copy-stack">
            <p className="slide1-kicker">Managed application protection</p>

            <div className="eyebrow slide1-reference-eyebrow">
              <span className="eyebrow-dot" />
              24/7 Managed Protection
            </div>

            <h1 className="display-title hero-title">
              Managed cyber defense
              <br /> for growing teams
            </h1>

            <p className="lede">
              Let us take care of your cyber defense so you can focus on what you do best:
              running and growing your business.
            </p>

            <p className="body-copy">
              ATRAVA Defense is a managed WAF service that protects your websites and APIs
              with continuous monitoring, policy enforcement, threat blocking, managed SSL,
              and security operations support. It is innovated, managed, and operated by
              young Filipino cybersecurity professionals delivering credible,
              production-ready cyber defense for growing businesses.
            </p>

            <div className="button-row">
              <button className="button-primary">Start protected access</button>
              <button className="button-outline">See what is protected</button>
            </div>

            <div className="slide1-highlights">
              <span>Reverse-proxy WAF</span>
              <span>Tenant-aware controls</span>
              <span>Security operations support</span>
            </div>

            <div className="slide1-stats-grid">
              {stats.map(([value, label]) => (
                <div key={label} className="slide1-stat-card">
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="slide1-visual">
            <div className="slide1-visual-stage">
              <div className="slide1-image-card">
                <div className="slide1-image-wrap">
                  <ParticleBrainCanvas
                    theme="shield"
                    behavior="drift"
                    glow={true}
                    className="slide1-shield-canvas"
                  />

                  <Image
                    src={shieldImage}
                    alt="ATRAVA shield"
                    fill
                    className="slide1-shield-image"
                    sizes="(max-width: 900px) 80vw, 720px"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`slide1-features reveal ${isVisible ? "is-visible" : ""}`}>
          <div className="features-grid">
            {features.map(([icon, title, description], index) => (
              <div
                key={title}
                className="glass-card feature-card"
                style={{ animationDelay: reduceMotion ? "0ms" : `${index * 120}ms` }}
              >
                <span className="feature-icon">{icon}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}