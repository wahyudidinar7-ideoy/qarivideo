import * as React from "react";
import { cn } from "@/src/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      default:
        "bg-[#D4AF37] text-[#071510] font-semibold hover:bg-[#E2C15A] shadow-sm shadow-[#D4AF37]/15",
      secondary:
        "bg-[#122E24] text-[#F2EDE2] border border-[#D4AF37]/20 hover:bg-[#173A2E] hover:border-[#D4AF37]/40",
      outline:
        "border border-[#D4AF37]/25 bg-transparent text-[#E5DEC9] hover:bg-[#122E24]/80 hover:text-[#F6E7B4]",
      ghost:
        "bg-transparent text-[#96AB9F] hover:bg-[#122E24]/70 hover:text-[#F2EDE2]",
      destructive:
        "bg-red-600/90 text-white hover:bg-red-600",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      default: "h-10 px-4 py-2 text-sm",
      sm: "h-8 px-3 text-xs",
      lg: "h-11 px-5 text-sm",
      icon: "h-10 w-10 p-0",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
