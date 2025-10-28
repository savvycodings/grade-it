"use client"

import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import * as React from "react"
import { cn } from "utils/cn"
import { CheckIcon } from "../icons/check-icon"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-5 w-5 shrink-0 rounded-sm border-2 border-[#3b4cca] bg-white shadow-[2px_2px_0px_0px_#3b4cca] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffde00] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-[#3b4cca] data-[state=checked]:bg-[#ffde00] data-[state=checked]:shadow-[1px_1px_0px_0px_#3b4cca]",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className={cn("flex items-center justify-center text-[#3b4cca]")}>
      <CheckIcon className="z-[2] size-4 text-current font-black" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
