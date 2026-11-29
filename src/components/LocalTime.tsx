"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";

const format = () =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: site.timezone,
  }).format(new Date());

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 15_000);
  return () => clearInterval(id);
};

// Live local time in Indore, useful for anyone scheduling across time zones.
export default function LocalTime() {
  const time = useSyncExternalStore(subscribe, format, () => "--:--");
  return <span className="tabular-nums">{time}</span>;
}
