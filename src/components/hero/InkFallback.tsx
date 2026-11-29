"use client";

import { useState } from "react";
import InkRidge from "@/components/InkRidge";
import { discPosition, skyNow } from "@/lib/sky";

// Static ink-wash scene for browsers without WebGL: an orange sun (or a cream moon) behind
// three layers of SVG ridges. Same composition as the live painting.
export default function InkFallback({ className }: { className?: string }) {
  // Sun or moon placed by the time in Indore (computed once on mount)
  const [pos] = useState(() => {
    const sky = skyNow();
    return { ...discPosition(sky.progress, window.innerWidth < 768), night: sky.night };
  });
  return (
    <div aria-hidden className={className}>
      <div
        className="absolute aspect-square w-[22vw] max-w-[230px] min-w-[120px] -translate-x-1/2 translate-y-1/2 rounded-full"
        style={{
          left: `${pos.x * 100}%`,
          bottom: `${pos.y * 100}%`,
          background:
            pos.night > 0.5
              ? "radial-gradient(circle at 45% 40%, #f6f0df, #e4dcc6 70%, #d6cdb5)"
              : "radial-gradient(circle at 50% 45%, #ffbb6e, #f37c35 65%, #e0581f)",
          boxShadow: pos.night > 0.5 ? "0 0 60px 10px rgba(246,240,223,0.25)" : "0 0 80px 16px rgba(255,150,70,0.3)",
        }}
      />
      <InkRidge className="absolute bottom-[20%] left-0 h-[34%] w-full" seed={3} peaks={6} tone={0.35} />
      <InkRidge className="absolute bottom-[6%] left-0 h-[32%] w-full" seed={8} peaks={8} tone={0.6} />
      <InkRidge className="absolute -bottom-[2%] left-0 h-[26%] w-full" seed={13} peaks={11} tone={0.9} />
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-paper/80 to-transparent" />
    </div>
  );
}
