"use client";

import { useEffect, useRef, useState } from "react";
import ParticleBrainCanvas from "./ParticleBrainCanvas";
import CyberAttackAnalysis from "./CyberAttackAnalysis";
import "../styles/slide2.css";

export default function Slide2() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isGridVisible, setIsGridVisible] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;

    if (!grid || isGridVisible) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;

        if (entry?.isIntersecting) {
          setIsGridVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.2,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, [isGridVisible]);

  return (
    <section className="slide-section slide2-section motion-section">
      <div className="section-shell slide2-shell">
        <div className="slide2-topbar" data-stagger>
          <p className="slide2-tagline">
            DESIGNED FOR WEBSITES, APIS, SAAS TEAMS, AND MANAGED CUSTOMER ENVIRONMENTS
          </p>

          <div className="slide2-topbar-right">
            <span>OWASP CRS coverage</span>
            <span>Multi-tenant controls</span>
            <span>Analytics and logging</span>
            <span>Managed SSL delivery</span>
          </div>
        </div>

        <div className="slide2-header" data-stagger>
          <p className="slide2-label">CORE CAPABILITIES</p>
          <h1>
            The protection stack your customers expect from a serious WAF.
          </h1>
          <p className="slide2-description">
            This platform combines a reverse-proxy edge, policy-driven inspection,
            certificate automation, operational visibility, and tenant-scoped control
            into one managed layer.
          </p>
        </div>

        <div className="slide2-signal-board" data-stagger>
          <div className="slide2-stage">
            <ParticleBrainCanvas
              theme="signal"
              behavior="drift"
              glow={true}
              className="slide2-stage-background"
            />
            <div className="slide2-hero-copy">
              <p className="slide2-stage-kicker">Realtime protection film</p>
              <h2>One animated control surface that makes the platform feel alive.</h2>
              <p className="slide2-stage-description">
                A single visual system shows inspection, mitigation, and visibility working
                together instead of splitting attention across separate charts.
              </p>

              <div className="slide2-stage-pills">
                <span>Traffic inspection</span>
                <span>Attack replay</span>
                <span>Edge response</span>
              </div>

              <div className="slide2-stage-metrics">
                <div className="slide2-stage-metric">
                  <strong>24/7</strong>
                  <span>tenant-scoped monitoring</span>
                </div>
                <div className="slide2-stage-metric">
                  <strong>OWASP</strong>
                  <span>policy-backed mitigation</span>
                </div>
              </div>
            </div>
            <div className="slide2-graph-container">
              <CyberAttackAnalysis suppressHydrationWarning />

            </div>
          </div>
        </div>

        <div
          ref={gridRef}
          className={`slide2-grid ${isGridVisible ? "is-visible" : ""}`}
        >
          <div className="slide2-card" data-stagger>
            <h3>ModSecurity + OWASP CRS</h3>
            <p>Full request and optional response inspection backed by ModSecurity v3 and OWASP Core Rule Set coverage.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>Virtual Patching</h3>
            <p>Push policy-level mitigation for exposed vulnerabilities without waiting for origin code changes.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>Bot and Abuse Defense</h3>
            <p>Detect suspicious agents, crawler signatures, scraping patterns, and automated attack traffic.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>Adaptive Rate Limiting</h3>
            <p>Throttle by IP, endpoint, and user context with burst protection for login and API abuse scenarios.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>Geo and IP Controls</h3>
            <p>Allowlist or block countries, IPs, and CIDR ranges with logging for emergency containment.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>API-Specific Protection</h3>
            <p>Enforce API key presence, auth format expectations, and version rules for sensitive endpoints.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>Managed SSL Delivery</h3>
            <p>We provision and manage certificate coverage, custom SSL onboarding, and SNI-based domain handling for protected applications.</p>
          </div>

          <div className="slide2-card" data-stagger>
            <h3>Operational Visibility</h3>
            <p>Track blocked traffic, attack trends, top offending IPs, and tenant-scoped activity on a unified dashboard.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
