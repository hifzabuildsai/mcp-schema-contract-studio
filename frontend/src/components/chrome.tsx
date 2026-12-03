"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function Mark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-accent" />
      <path
        d="M8 12h16M8 16h10M8 20h13"
        className="stroke-accent-fg"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("scs-theme", next ? "dark" : "light");
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="h-11 rounded-md border border-line px-3 text-sm text-fg"
    >
      {dark ? "Light" : "Dark"}
    </button>
  );
}

function AccountLink() {
  const [href, setHref] = useState<"/login" | "/account">("/login");
  const [label, setLabel] = useState("Sign in");

  useEffect(() => {
    fetch("/api/session")
      .then((response) => response.json())
      .then((data: { user: { name?: string } | null }) => {
        if (data.user) {
          setHref("/account");
          setLabel(data.user.name ? data.user.name.split(" ")[0] : "Account");
        }
      })
      .catch(() => {
        setHref("/login");
        setLabel("Sign in");
      });
  }, []);

  return (
    <Link
      href={href}
      className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
    >
      {label}
    </Link>
  );
}

export function SiteHeader({ active }: { active?: "home" | "system" | "inspector" }) {
  const item = (key: typeof active, to: "/" | "/architecture" | "/studio", label: string) => (
    <Link
      href={to}
      className={`text-sm ${active === key ? "text-fg" : "text-muted"}`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-3">
          <Mark />
          <span className="text-sm font-medium tracking-tight">
            Contract
            <span className="text-muted"> Studio</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6">
          {item("system", "/architecture", "System")}
          {item("inspector", "/studio", "Inspector")}
          <AccountLink />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
