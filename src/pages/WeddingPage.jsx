import { useCallback, useEffect, useState } from "react";
import { useSite } from "../lib/site";
import LoadingScreen from "../components/LoadingScreen";
import Hero from "../components/Hero";
import Welcome from "../components/Welcome";
import Programme from "../components/Programme";
import DressCode from "../components/DressCode";
import Destination from "../components/Destination";
import Timeline from "../components/Timeline";
import Notes from "../components/Notes";
import InstagramFeed from "../components/InstagramFeed";
import Footer from "../components/Footer";
import LanguageSwitcher from "../components/LanguageSwitcher";
import CelebrationEffects from "../components/CelebrationEffects";

export default function WeddingPage() {
  const { content, error, reload } = useSite();
  const [loading, setLoading] = useState(true);
  const [showLoader, setShowLoader] = useState(true);
  const handleDone = useCallback(() => setLoading(false), []);
  const handleRemoved = useCallback(() => setShowLoader(false), []);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!error) return;
    document.getElementById("boot-splash")?.remove();
  }, [error]);

  if (error && !content) {
    return (
      <div className="page-error">
        <p>We couldn't load the wedding details.</p>
        <button type="button" onClick={reload}>
          Try again
        </button>
      </div>
    );
  }

  if (!content) return null;

  return (
    <>
      {showLoader && <LoadingScreen onDone={handleDone} onRemoved={handleRemoved} />}
      <main className="wedding-page">
        <Hero loading={loading} />
        <Welcome />
        <Programme />
        <DressCode />
        <InstagramFeed />
        <div className="travel-timeline-paper-flow">
          <Destination />
          <Timeline />
        </div>
        <Notes />
        <Footer />
        <CelebrationEffects />
        <LanguageSwitcher />
      </main>
    </>
  );
}
