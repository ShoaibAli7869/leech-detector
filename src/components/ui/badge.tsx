import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#DC2626] focus:ring-offset-2 focus:ring-offset-[#09090B]",
  {
    variants: {
      variant: {
        default:
          "bg-[#DC2626]/15 text-[#DC2626] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        active:
          "bg-[#22C55E]/15 text-[#4ADE80] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        secondary:
          "bg-[#18181B] text-[#E4E4E7] border border-[#27272A] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        caution:
          "bg-[#FACC15]/15 text-[#FACC15] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        critical:
          "bg-[#DC2626]/15 text-[#F87171] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        ghost:
          "bg-[#52525B]/15 text-[#71717A] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        outline:
          "border border-[#27272A] text-[#A1A1AA] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
        premium:
          "bg-[#A855F7]/15 text-[#A855F7] rounded-badge px-2.5 py-0.5 text-xs uppercase tracking-[0.05em]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
