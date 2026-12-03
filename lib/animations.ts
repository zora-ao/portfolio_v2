import type { Variants } from "framer-motion";

export const EASE_EXPO: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export const maskReveal: Variants = {
  hidden: { y: "110%" },
  visible: {
    y: "0%",
    transition: { duration: 0.8, ease: EASE_EXPO },
  },
};
