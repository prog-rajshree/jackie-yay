import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-16 w-full rounded-2xl border-2 border-denim-100 bg-white px-5 text-lg font-semibold text-denim-900 outline-none transition-colors placeholder:font-normal placeholder:text-denim-300 focus:border-denim-500",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
