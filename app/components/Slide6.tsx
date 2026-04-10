import "../styles/slide6.css";

export default function Slide6() {
  return (
    <section className="slide-section slide6-section motion-section">
      <div className="slide6-wrapper">
        <div className="slide6-left" data-stagger>
          <p className="slide6-tag">OPERATIONS AND CONTROL</p>

          <h1 className="slide6-title">
            Operate security from one control layer without adding complexity for customers.
          </h1>

          <p className="slide6-description">
            ATRAVA Defense gives your team one place to manage policies, SSL, protected
            applications, analytics, and tenant-scoped activity while customers experience a clean,
            managed protection layer in front of their sites and APIs.
          </p>

          <div className="slide6-features">
            <div className="slide6-feature-card" data-stagger>
              <h3>Edge inspection</h3>
              <p>Traffic is inspected before it reaches origin infrastructure.</p>
            </div>

            <div className="slide6-feature-card" data-stagger>
              <h3>Real-time sync</h3>
              <p>Application and policy changes are picked up without manual node edits.</p>
            </div>

            <div className="slide6-feature-card" data-stagger>
              <h3>Operational clarity</h3>
              <p>Teams can review logs, analytics, status, and tenant-scoped activity centrally.</p>
            </div>
          </div>
        </div>

        <div className="slide6-right" data-stagger>
          <p className="slide6-tag">GET STARTED</p>

          <h2 className="slide6-cta-title">
            Protect production websites and APIs with a managed enterprise WAF.
          </h2>

          <p className="slide6-cta-desc">
            Deliver commercially credible protection with managed SSL, policy enforcement,
            threat visibility, and security controls built for live customer environments and
            operated by young Filipino cybersecurity professionals.
          </p>

          <button className="primary-btn">Start with ATRAVA Defense</button>
          <button className="secondary-btn">Review pricing</button>
        </div>
      </div>
    </section>
  );
}
