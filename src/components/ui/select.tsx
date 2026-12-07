import * as React from "react";
import { cn } from "@/src/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  ariaLabel?: string;
}

export function Select({
  value,
  onValueChange,
  options,
  className,
  ariaLabel,
}: SelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[#D4AF37]/20 bg-[#071510]/90 px-3 py-2 text-sm text-[#F2EDE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/50 cursor-pointer",
        className
      )}
    >
      {options.map((opt) => (
        <option
          key={opt.value}
          value={opt.value}
          className="bg-[#0B2019] text-[#F2EDE2]"
        >
          {opt.label}
        </option>
      ))}
    </select>
  );
}
