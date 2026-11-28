import { useEffect, useMemo, useState } from "react";
import PetalsCanvas from "./PetalsCanvas";
import { prefersReducedMotion } from "../lib/hooks";

export default function CelebrationEffects() {
  const [ready, setReady] = useState(false);
  const reduced = useMemo(() => (typeof window !== "undefined" ? prefersReducedMotion() : true), []);

  useEffect(() => {
    if (reduced) return;
    const boot = window.setTimeout(() => setReady(true), 1100);
    return () => window.clearTimeout(boot);
  }, [reduced]);

  if (reduced || !ready) return null;

  return (
    <div className="celebration-fx" aria-hidden="true">
      <PetalsCanvas
        className="celebration-fx__petals"
        petalCount={8}
        speedMultiplier={0.45}
        maxFps={28}
        roseRatio={0.15}
      />
    </div>
  );
}
