"use client";

/**
 * Ambient animated background — grid tersamar + orb neon melayang perlahan.
 * Menghormati prefers-reduced-motion lewat CSS (lihat globals.css).
 */
export default function AnimatedBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-void">
      <div className="absolute inset-0 bg-grid-glow" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(62,203,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(62,203,255,0.6) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div className="absolute -top-20 -left-20 h-96 w-96 rounded-full bg-neon-blue/20 blur-[120px] animate-float" />
      <div className="absolute top-1/3 -right-10 h-[28rem] w-[28rem] rounded-full bg-neon-violet/20 blur-[140px] animate-drift" />
      <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-neon-pink/10 blur-[130px] animate-pulseGlow" />
    </div>
  );
}
