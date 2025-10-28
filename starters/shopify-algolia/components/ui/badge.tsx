import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "utils/cn"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border-3 px-3 py-1 text-xs font-black uppercase transition-all focus:outline-none focus:ring-2 focus:ring-ring",
  {
    variants: {
      variant: {
        default: "border-[#3b4cca] bg-[#ffde00] text-[#3b4cca] shadow-[2px_2px_0px_0px_#3b4cca]",
        secondary: "border-[#3b4cca] bg-white text-[#3b4cca] shadow-[2px_2px_0px_0px_#3b4cca]",
        destructive: "border-[#b71c1c] bg-[#ff6f00] text-white shadow-[2px_2px_0px_0px_#b71c1c]",
        outline: "border-[#3b4cca] bg-background text-[#3b4cca]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
