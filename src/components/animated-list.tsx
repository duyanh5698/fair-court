"use client";

import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react";

/** Holds keyed AnimatedRow children: rows added or removed while the page is open fade in and out; rows on first paint stay still. */
export function AnimatedRows({ children }: { children: React.ReactNode }) {
  return <AnimatePresence initial={false}>{children}</AnimatePresence>;
}

/** A list row that fades and slides a little when it arrives or leaves; the rows below glide into place. */
export function AnimatedRow(props: HTMLMotionProps<"li">) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      {...props}
    />
  );
}
