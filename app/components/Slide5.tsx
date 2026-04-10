"use client";

import { useEffect, useState, useRef } from "react";
import "../styles/slide5.css";

export default function Slide5() {
  const [prices, setPrices] = useState({ essential: 0, professional: 0, business: 0 });
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      });
    });

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const essentialTimer = setInterval(() => {
      setPrices(p => ({ ...p, essential: Math.min(p.essential + 2, 79) }));
    }, 40);

    const professionalTimer = setInterval(() => {
      setPrices(p => ({ ...p, professional: Math.min(p.professional + 3, 179) }));
    }, 40);

    const businessTimer = setInterval(() => {
      setPrices(p => ({ ...p, business: Math.min(p.business + 6, 399) }));
    }, 40);

    return () => {
      clearInterval(essentialTimer);
      clearInterval(professionalTimer);
      clearInterval(businessTimer);
    };
  }, [isVisible]);

  return (
    <section className="slide-section slide5-section motion-section" ref={sectionRef}>
      <div className="slide5-shell">
        <div className="slide5-overview">
          <div className="slide5-header" data-stagger>
            <p className="slide5-tag">PRICING</p>

            <h1 className="slide5-title">
              Service plans for teams that want
              <br />
              cyber defense handled well.
            </h1>

            <p className="slide5-description">
              Every plan is built around managed protection, operational support, and visibility that
              scales with the importance of the applications you protect.
            </p>
          </div>

        </div>

        <div className="slide5-cards">

          {/* CARD 1 */}
          <div className="slide5-card" data-stagger>
            <div className="slide5-card-activity" aria-hidden="true">
              <span style={{ ["--activity-width" as string]: "58%" }} />
              <span style={{ ["--activity-width" as string]: "74%" }} />
            </div>
            <p className="plan">MANAGED ESSENTIAL</p>
            <h2>${prices.essential} <span>/mo</span></h2>
            <p className="desc">
              For smaller teams that need managed website protection,
              guided onboarding, and dependable baseline coverage.
            </p>
            <ul>
              <li>1 protected website or application</li>
              <li>Managed WAF monitoring with scheduled support</li>
              <li>7-day TTL retention for logs and analytics data</li>
              <li>Managed SSL and domain onboarding support</li>
              <li>Threat blocking with core analytics visibility</li>
              <li>Email support during business hours</li>
              <li>$790 billed annually</li>
            </ul>
            <button>Get started</button>
          </div>

          {/* CARD 2 */}
          <div className="slide5-card featured" data-stagger>
            <div className="badge">MOST POPULAR</div>
            <div className="slide5-card-activity" aria-hidden="true">
              <span style={{ ["--activity-width" as string]: "82%" }} />
              <span style={{ ["--activity-width" as string]: "95%" }} />
            </div>
            <p className="plan">MANAGED PROFESSIONAL</p>
            <h2>${prices.professional} <span>/mo</span></h2>
            <p className="desc">
              For growing businesses that need stronger protection,
              deeper visibility, and regular policy tuning from a managed team.
            </p>
            <ul>
              <li>1 protected website or application</li>
              <li>Priority managed WAF operations</li>
              <li>Managed bot mitigation, geo controls, and rate limiting</li>
              <li>Virtual patching and tuned policy adjustments</li>
              <li>15-day TTL retention for logs and analytics data</li>
              <li>Priority support and faster response handling</li>
              <li>$1,790 billed annually</li>
            </ul>
            <button className="primary">Get started</button>
          </div>

          {/* CARD 3 */}
          <div className="slide5-card" data-stagger>
            <div className="slide5-card-activity" aria-hidden="true">
              <span style={{ ["--activity-width" as string]: "76%" }} />
              <span style={{ ["--activity-width" as string]: "88%" }} />
            </div>
            <p className="plan">MANAGED BUSINESS</p>
            <h2>${prices.business} <span>/mo</span></h2>
            <p className="desc">
              For business-critical applications that require higher-touch defense,
              faster escalation, and broader operational coverage.
            </p>
            <ul>
              <li>Up to 3 protected websites or applications</li>
              <li>24/7 managed WAF operations and escalation handling</li>
              <li>Advanced threat controls with hands-on tuning</li>
              <li>30-day TTL retention for logs and analytics data</li>
              <li>Priority support with faster response targets</li>
              <li>Commercial-grade onboarding and service guidance</li>
              <li>$3,990 billed annually</li>
            </ul>
            <button>Get started</button>
          </div>

          {/* CARD 4 */}
          <div className="slide5-card" data-stagger>
            <div className="slide5-card-activity" aria-hidden="true">
              <span style={{ ["--activity-width" as string]: "48%" }} />
              <span style={{ ["--activity-width" as string]: "67%" }} />
            </div>
            <p className="plan">MANAGED MULTI-SITE & CUSTOM</p>
            <h2>Custom</h2>
            <p className="desc">
              For agencies, larger organizations, and teams that need a tailored managed
              protection program across multiple sites.
            </p>
            <ul>
              <li>Multiple protected websites or applications portfolios</li>
              <li>Tailored 24/7 cyber defense operations coverage</li>
              <li>Custom onboarding, policy workflows, and reporting</li>
              <li>Dedicated service planning and commercial alignment</li>
              <li>Custom SLA and support structure</li>
            </ul>
            <button>Talk to sales</button>
          </div>
        </div>
      </div>
    </section>
  );
}
