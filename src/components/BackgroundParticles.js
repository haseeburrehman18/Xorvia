"use client";

import { motion } from "framer-motion";

export default function BackgroundParticles() {
  const particles = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: (i * 37) % 100,
    y: (i * 61) % 100,
    size: 6 + ((i * 17) % 7),
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            backgroundColor: "var(--brand)",
          }}
          animate={{
            y: [0, -20, 0, 15, 0],
            x: [0, 10, -10, 5, 0],
            opacity: [0.2, 0.8, 0.3],
          }}
          transition={{
            duration: 1.5 + (p.id % 20) / 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}