"use client";
import { useState, useEffect } from "react";
import "../styles/cyber-attack-analysis.css";

const BAR_COUNT = 12;

const generateBarData = () => {
  const highlightedIndex = Math.floor(Math.random() * BAR_COUNT);
  return Array.from({ length: BAR_COUNT }, (_, i) => ({
    id: i,
    height: Math.random() * 80 + 15,
    isHighlighted: i === highlightedIndex,
  }));
};

export default function CyberAttackAnalysis() {
  const [barData, setBarData] = useState(generateBarData());

  useEffect(() => {
    const interval = setInterval(() => {
      setBarData(generateBarData());
    }, 1000); // Refresh data every second for smooth animation

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="cyber-attack-analysis">
      <header className="cyber-attack-header">
        <h3>Cyber Attack Analysis — Global Status</h3>
      </header>

      <div className="cyber-attack-chart-container">
        <div className="cyber-attack-chart">
          {barData.map((bar) => (
            <div key={bar.id} className="cyber-attack-bar-wrapper">
              <div
                className={`cyber-attack-bar ${bar.isHighlighted ? "highlighted" : ""}`}
                style={{
                  height: `${bar.height}%`,
                }}
              />
            </div>
          ))}
        </div>
        <div className="cyber-attack-labels">
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <span key={i}>{(i + 1).toString().padStart(2, "0")}</span>
          ))}
        </div>
      </div>

      <footer className="cyber-attack-footer">
        <div className="cyber-attack-footer-item">
          <span className="title">System Incidents — 24hr Mitigation</span>
          <span className="value ok">Preventative Actions ✓</span>
          <span className="sub-value">Secure Perimeter</span>
        </div>
        <div className="cyber-attack-footer-item">
          <span className="title">Current Threat Level</span>
          <span className="value warning">Level 2 (Moderate)</span>
          <span className="sub-value">Automated Analysis</span>
        </div>
        <div className="cyber-attack-footer-item">
          <span className="title">Network Integrity — Uptime & Health</span>
          <span className="value ok">✓ Optimal Health</span>
          <span className="sub-value">99.98% Uptime</span>
        </div>
      </footer>
    </div>
  );
}
