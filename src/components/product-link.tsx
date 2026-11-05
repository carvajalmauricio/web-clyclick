import type { ComponentProps } from "react";
import Link from "next/link";

type ProductLinkProps = Omit<ComponentProps<"a">, "href"> & { href: string };

export function ProductLink({ href, ...props }: ProductLinkProps) {
  // The public MishkiTap site is served by a separate Cloudflare Worker.
  if (href === "/mishkitap" || href.startsWith("/mishkitap#")) {
    return <a {...props} href={href} />;
  }

  return <Link {...props} href={href} />;
}
