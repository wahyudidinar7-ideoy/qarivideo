import * as React from "react";
import { cn } from "@/src/lib/utils";

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
  ariaLabel?: string;
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  className,
  ariaLabel,
}: SliderProps) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

  return (
    <div className={cn("relative flex items-center w-full h-5", className)}>
      <div className="relative w-full h-1.5 rounded-full bg-[#15352A] overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#B89225] to-[#E5C665] rounded-full"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>
      <input
        type="range"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div
        className="pointer-events-none absolute w-3.5 h-3.5 rounded-full bg-[#F6E7B4] border-2 border-[#071510] shadow-md -translate-x-1/2 transition-transform"
        style={{ left: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}
