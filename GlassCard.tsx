import { HTMLAttributes } from "react";
import clsx from "clsx";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
  glowColor?: "blue" | "violet" | "none";
}

export default function GlassCard({ className, strong, glowColor = "none", children, ...props }: GlassCardProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl",
        strong ? "glass-strong" : "glass",
        glowColor === "blue" && "shadow-glow",
        glowColor === "violet" && "shadow-glow-violet",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
