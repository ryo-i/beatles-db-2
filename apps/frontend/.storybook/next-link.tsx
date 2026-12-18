import React from "react";

type LinkProps = {
  href: string | { pathname?: string };
  children?: React.ReactNode;
  className?: string;
  scroll?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

/** Storybook（Vite）用。next/link を通常の <a> にする。 */
export default function Link({
  href,
  children,
  className,
  scroll: _scroll,
  ...rest
}: LinkProps) {
  const url = typeof href === "string" ? href : (href.pathname ?? "#");
  return (
    <a href={url} className={className} {...rest}>
      {children}
    </a>
  );
}
