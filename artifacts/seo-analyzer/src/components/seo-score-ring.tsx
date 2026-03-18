import { motion } from "framer-motion";
import { clsx } from "clsx";

interface SeoScoreRingProps {
  score: number;
  maxScore?: number;
  className?: string;
}

export function SeoScoreRing({ score, maxScore = 100, className }: SeoScoreRingProps) {
  const percentage = Math.min(100, Math.max(0, (score / maxScore) * 100));
  const radius = 70;
  const strokeWidth = 14;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const viewBox = `0 0 ${radius * 2} ${radius * 2}`;

  let colorClass = "text-emerald-500";
  let dropShadowColor = "drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]";
  
  if (percentage < 50) {
    colorClass = "text-rose-500";
    dropShadowColor = "drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]";
  } else if (percentage < 80) {
    colorClass = "text-amber-500";
    dropShadowColor = "drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]";
  }

  return (
    <div className={clsx("relative inline-flex items-center justify-center w-28 h-28 sm:w-36 sm:h-36", className)}>
      <svg viewBox={viewBox} className="w-full h-full transform -rotate-90">
        <circle
          stroke="currentColor"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="text-muted/30"
        />
        <motion.circle
          stroke="currentColor"
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference + " " + circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className={clsx(colorClass, dropShadowColor)}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-3xl sm:text-5xl font-display font-extrabold text-foreground tracking-tighter">
          {score}
        </span>
        <span className="text-[10px] sm:text-sm font-medium text-muted-foreground uppercase tracking-widest mt-0.5 sm:mt-1">
          Score
        </span>
      </div>
    </div>
  );
}
