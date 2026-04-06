"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SETTINGS_SECTIONS } from "../settingsConfig";

export default function SettingsNav() {
  const pathname = usePathname() || "";

  return (
    <nav className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap gap-2">
        {SETTINGS_SECTIONS.map((item) => {
          const expectedPath = `/en/dashboard/settings/${item.path}`;
          const isActive = pathname.endsWith(expectedPath);
          return (
            <Link
              key={item.section}
              href={expectedPath}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
