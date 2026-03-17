import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#DC2626] text-white hover:bg-[#EF4444] uppercase tracking-wide hover:shadow-[0_0_20px_rgba(220,38,38,0.3)]",
        secondary:
          "bg-[#18181B] text-[#E4E4E7] border border-[#27272A] hover:bg-[#27272A] hover:border-[#3F3F46] font-semibold",
        outline:
          "border border-[#27272A] bg-transparent text-[#A1A1AA] hover:bg-[#18181B] hover:text-[#FAFAFA] hover:border-[#3F3F46]",
        ghost: "text-[#A1A1AA] hover:bg-[#18181B] hover:text-[#FAFAFA]",
        destructive:
          "bg-[#DC2626] text-white hover:bg-[#B91C1C] uppercase tracking-wide",
        link: "text-[#DC2626] underline-offset-4 hover:underline font-semibold",
      },
      size: {
        default: "h-10 px-5 py-2.5 rounded-btn",
        sm: "h-8 px-3.5 py-1.5 rounded-btn text-xs",
        lg: "h-12 px-8 py-3 rounded-btn text-sm",
        icon: "h-10 w-10 rounded-btn",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
