import Link from "next/link";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = Omit<React.ComponentProps<typeof Link>, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string };

/** A real <a> styled as a button (base-ui's Button is for <button> only). */
export function LinkButton({ variant = "default", size = "lg", className, ...props }: Props) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), "h-11 rounded-full px-6 text-sm", className)}
      {...props}
    />
  );
}
