"use client";
import { useEffect, useState } from "react";
import "../styles/cyber-attack-analysis.css";

const BAR_COUNT = 12;
const LABELS = Array.from({ length: BAR_COUNT }, (_, i) => (i + 1).toString().padStart(2, "0"));

type ThreatBar = {
  id: number;
  height: number;
  isHighlighted: boolean;
};

type ThreatGraphState = {
  bars: ThreatBar[];
  peak: number;
  average: number;
  activeThreats: number;
};

const createInitialBars = (): ThreatBar[] =>
  Array.from({ length: BAR_COUNT }, (_, i) => ({
    id: i,
    height: 0,
    isHighlighted: false,
  }));

const generateGraphState = (): ThreatGraphState => {
  const highlightedIndex = Math.floor(Math.random() * BAR_COUNT);
  const bars = Array.from({ length: BAR_COUNT }, (_, i) => ({
    id: i,
    height: Math.random() * 80 + 15,
    isHighlighted: i === highlightedIndex,
  }));

  return {
    bars,
    peak: bars.reduce((currentMax, bar) => Math.max(currentMax, bar.height), 0),
    average: bars.reduce((sum, bar) => sum + bar.height, 0) / bars.length,
    activeThreats: bars.filter((bar) => bar.height > 65).length,
  };
};

const initialGraphState: ThreatGraphState = {
  bars: createInitialBars(),
  peak: 0,
  average: 0,
  activeThreats: 0,
};

export default function CyberAttackAnalysis({
  suppressHydrationWarning = false,
}: {
  suppressHydrationWarning?: boolean;
}) {
  const [graphState, setGraphState] = useState<ThreatGraphState>(initialGraphState);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setGraphState(generateGraphState());
    }, 0);

    const interval = setInterval(() => {
      setGraphState(generateGraphState());
    }, 1000);

    return () => {
      window.clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="cyber-attack-analysis" suppressHydrationWarning={suppressHydrationWarning}>
      <header className="cyber-attack-header">
        <div>
          <p className="cyber-attack-eyebrow">Threat telemetry</p>
          <h3>Cyber Attack Analysis - Global Status</h3>
        </div>
        <span className="cyber-attack-live-pill">Live</span>
      </header>

      <div className="cyber-attack-summary">
        <div className="cyber-attack-summary-item">
          <span className="label">Peak activity</span>
          <strong>{Math.round(graphState.peak)}%</strong>
        </div>
        <div className="cyber-attack-summary-item">
          <span className="label">Average load</span>
          <strong>{Math.round(graphState.average)}%</strong>
        </div>
        <div className="cyber-attack-summary-item">
          <span className="label">Critical bands</span>
          <strong>{graphState.activeThreats}</strong>
        </div>
      </div>

      <div className="cyber-attack-chart-container">
        <div className="cyber-attack-grid" aria-hidden="true">
          <span>100</span>
          <span>75</span>
          <span>50</span>
          <span>25</span>
        </div>
        <div className="cyber-attack-chart">
          {graphState.bars.map((bar) => (
            <div key={bar.id} className="cyber-attack-bar-wrapper">
              <div
                className={`cyber-attack-bar ${bar.isHighlighted ? "highlighted" : ""}`}
                style={{ height: `${bar.height}%` }}
              />
            </div>
          ))}
        </div>
        <div className="cyber-attack-labels">
          {LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>

      <footer className="cyber-attack-footer">
        <div className="cyber-attack-footer-item">
          <span className="title">System incidents - 24hr mitigation</span>
          <span className="value ok">Preventative actions secured</span>
          <span className="sub-value">Secure perimeter</span>
        </div>
        <div className="cyber-attack-footer-item">
          <span className="title">Current threat level</span>
          <span className="value warning">Level 2 (Moderate)</span>
          <span className="sub-value">Automated analysis</span>
        </div>
        <div className="cyber-attack-footer-item">
          <span className="title">Network integrity - uptime and health</span>
          <span className="value ok">Optimal health</span>
          <span className="sub-value">99.98% uptime</span>
        </div>
      </footer>
    </div>
  );
}
