"use client";

export default function Template({ children }: { children: React.ReactNode }) {
  // The animation is defined in globals.css
  return <div className="fade-in">{children}</div>;
}
