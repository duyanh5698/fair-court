"use client";

import { MotionConfig } from "motion/react";

/** Animate UI components skip their movement when the phone asks for reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
