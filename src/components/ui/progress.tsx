import * as React from "react";
import { cn } from "@/src/lib/utils";

export function Progress({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "relative h-2.5 w-full overflow-hidden rounded-full bg-[#102A21] border border-[#D4AF37]/20",
        className
      )}
    >
      <div
        className="h-full bg-gradient-to-r from-[#B89225] via-[#D4AF37] to-[#F3DA83] transition-all duration-150"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
