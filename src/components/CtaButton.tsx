import type { AnchorHTMLAttributes } from "react";

type CtaButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "secondary" | "dark";
};

const variants = {
  primary:
    "bg-brand-yellow text-brand-ink hover:bg-yellow-300 focus-visible:outline-brand-yellow",
  secondary:
    "border border-brand-green bg-white text-brand-green hover:bg-brand-mist focus-visible:outline-brand-green",
  dark: "bg-brand-green text-white hover:bg-brand-leaf focus-visible:outline-brand-green",
};

export function CtaButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: CtaButtonProps) {
  return (
    <a
      className={`inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 text-sm font-extrabold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}
