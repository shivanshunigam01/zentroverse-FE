import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";

type NextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string | { pathname?: string; query?: Record<string, string>; hash?: string };
  replace?: boolean;
  scroll?: boolean;
  prefetch?: boolean;
  children?: ReactNode;
};

function hrefToPath(href: NextLinkProps["href"]) {
  if (typeof href === "string") return href;
  const path = href.pathname || "/";
  const search = href.query
    ? `?${new URLSearchParams(href.query).toString()}`
    : "";
  const hash = href.hash ? `#${href.hash.replace(/^#/, "")}` : "";
  return `${path}${search}${hash}`;
}

const Link = forwardRef<HTMLAnchorElement, NextLinkProps>(function Link(
  { href, replace, scroll: _scroll, prefetch: _prefetch, children, ...props },
  ref,
) {
  return (
    <RouterLink ref={ref} to={hrefToPath(href)} replace={replace} {...props}>
      {children}
    </RouterLink>
  );
});

export default Link;
