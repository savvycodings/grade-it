import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "utils/cn"

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-none text-sm font-black uppercase transition-all active:translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[#ffde00] hover:text-[#3b4cca]",
        destructive: "bg-destructive text-destructive-foreground hover:bg-[#ffde00] hover:text-[#3b4cca]",
        outline: "bg-background text-foreground hover:bg-[#ffde00] hover:text-[#3b4cca]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[#ffde00] hover:text-[#3b4cca]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    const pixelBorder = variant !== "ghost" && variant !== "link" && size !== "icon" && (
      <>
        {/* Pixelated border */}
        <div className="pointer-events-none absolute -top-1.5 left-1.5 h-1.5 w-1/2 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute -top-1.5 right-1.5 h-1.5 w-1/2 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute -bottom-1.5 left-1.5 h-1.5 w-1/2 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute -bottom-1.5 right-1.5 h-1.5 w-1/2 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute bottom-0 left-0 size-1.5 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute bottom-0 right-0 size-1.5 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute left-0 top-0 size-1.5 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute right-0 top-0 size-1.5 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute -left-1.5 top-1.5 h-2/3 w-1.5 bg-foreground dark:bg-ring" />
        <div className="pointer-events-none absolute -right-1.5 top-1.5 h-2/3 w-1.5 bg-foreground dark:bg-ring" />
        {variant !== "outline" && (
          <>
            {/* Top shadow */}
            <div className="pointer-events-none absolute left-0 top-0 h-1.5 w-full bg-foreground/20" />
            <div className="pointer-events-none absolute left-0 top-1.5 h-1.5 w-3 bg-foreground/20" />
            {/* Bottom shadow */}
            <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-foreground/20" />
            <div className="pointer-events-none absolute bottom-1.5 right-0 h-1.5 w-3 bg-foreground/20" />
          </>
        )}
      </>
    )
    
    const iconPixelBorder = size === "icon" && (
      <>
        <div className="pointer-events-none absolute left-0 top-0 h-[5px] w-full bg-foreground dark:bg-ring md:h-1.5" />
        <div className="pointer-events-none absolute bottom-0 h-[5px] w-full bg-foreground dark:bg-ring md:h-1.5" />
        <div className="pointer-events-none absolute -left-1 bottom-1 h-1/2 w-[5px] bg-foreground dark:bg-ring md:w-1.5" />
        <div className="pointer-events-none absolute -left-1 top-1 h-1/2 w-[5px] bg-foreground dark:bg-ring md:w-1.5" />
        <div className="pointer-events-none absolute -right-1 bottom-1 h-1/2 w-[5px] bg-foreground dark:bg-ring md:w-1.5" />
        <div className="pointer-events-none absolute -right-1 top-1 h-1/2 w-[5px] bg-foreground dark:bg-ring md:w-1.5" />
      </>
    )
    
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
        {asChild ? (
          <span className="relative inline-flex items-center justify-center gap-1.5">
            {children}
            {pixelBorder}
            {iconPixelBorder}
          </span>
        ) : (
          <>
            {children}
            {pixelBorder}
            {iconPixelBorder}
          </>
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
