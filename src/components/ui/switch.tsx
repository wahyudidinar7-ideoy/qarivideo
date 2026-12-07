import * as React from "react";
import { cn } from "@/src/lib/utils";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  ariaLabel?: string;
}

export function Switch({ checked, onCheckedChange, id, ariaLabel }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60",
        checked
          ? "bg-[#D4AF37] border-[#E8CA69]"
          : "bg-[#122E24] border-[#D4AF37]/25"
      )}
    >
      <span
        className={cn(
          "pointer-events-none block h-4 w-4 rounded-full shadow-sm transition-transform",
          checked
            ? "translate-x-5.5 bg-[#071510]"
            : "translate-x-1 bg-[#96AB9F]"
        )}
      />
    </button>
  );
}
