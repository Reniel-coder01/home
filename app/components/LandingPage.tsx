"use client";

import PageMotion from "./PageMotion";
import DeckProgress from "./DeckProgress";
import Slide1 from "./Slide1";
import Slide2 from "./Slide2";
import Slide3 from "./Slide3";
import Slide4 from "./Slide4";
import Slide5 from "./Slide5";
import Slide6 from "./Slide6";

export default function LandingPage() {
  return (
    <main className="deck-shell premium-deck">
      <PageMotion />
      <DeckProgress />
      <Slide1 />
      <Slide2 />
      <Slide3 />
      <Slide4 />
      <Slide5 />
      <Slide6 />
    </main>
  );
}
