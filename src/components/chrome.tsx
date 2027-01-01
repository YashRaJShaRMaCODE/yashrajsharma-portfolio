"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [["/work", "Work"], ["/method", "Method"], ["/build", "Build"], ["/commission", "Commission"]];

export function Nav() {
  const path = usePathname();
  return (
    <header className="nav">
      <Link aria-label="YRS, Yash Raj Sharma, home" className="mark" href="/">YRS</Link>
      <nav aria-label="Main">
        {pages.map(([href, name]) => <Link aria-current={path === href ? "page" : path.startsWith(href) ? true : undefined} href={href} key={href}>{name}</Link>)}
      </nav>
    </header>
  );
}
