import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "brass" | "outline" | "ghost" | "danger" | "ivory";
type Size = "sm" | "md" | "lg" | "icon";
const variants: Record<Variant, string> = {
  primary: "bg-forest text-ivory hover:bg-forest-light shadow-card",
  brass: "bg-brass text-white hover:bg-brass-dark shadow-card",
  outline: "border border-forest/25 bg-white/60 text-forest hover:border-brass hover:text-brass-dark",
  ghost: "text-forest hover:bg-forest/5",
  danger: "bg-red-700 text-white hover:bg-red-800 shadow-card",
  ivory: "bg-ivory text-forest hover:bg-white shadow-card",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm", md: "h-11 px-6 text-sm", lg: "h-12 px-8 text-base", icon: "h-10 w-10",
};
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant; size?: Size; loading?: boolean;
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => (
    <button ref={ref} disabled={disabled || loading}
      className={cn("inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 hover:-translate-y-px active:translate-y-0 disabled:pointer-events-none disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass",
        variants[variant], sizes[size], className)} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  ));
Button.displayName = "Button";
