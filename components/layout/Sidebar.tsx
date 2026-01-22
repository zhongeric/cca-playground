"use client";

import { useState } from "react";
import { Menu, X } from "react-feather";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  label: string;
}

const navItems: NavItem[] = [
  { id: "intro", label: "Intro" },
  { id: "configure", label: "Configure" },
  { id: "visualize", label: "Visualize" },
  { id: "export", label: "Export" },
  { id: "docs", label: "Docs" },
];

interface SidebarProps {
  activeSection: string;
}

export function Sidebar({ activeSection }: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="fixed top-6 right-6 z-nav sm:hidden w-10 h-10 flex items-center justify-center text-light-neutral-2 dark:text-dark-neutral-2"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? (
          <X className="w-6 h-6 text-light-neutral-1 dark:text-dark-neutral-1" />
        ) : (
          <Menu className="w-6 h-6 text-light-neutral-1 dark:text-dark-neutral-1" />
        )}
      </button>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-scrim z-scrim sm:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed sm:sticky sm:top-12 sm:self-start left-0 top-0 h-screen sm:h-fit w-64 sm:w-48 bg-transparent flex flex-col gap-6 px-6 sm:px-0 py-12 sm:py-16 border-r border-light-surface-3 dark:border-dark-surface-3 transition-transform",
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full sm:translate-x-0",
        )}
      >
        {/* Navigation items */}
        <nav className="flex flex-col gap-3 w-full">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(item.id);
              }}
              className={cn(
                "w-full text-left text-sm tracking-wide transition-colors",
                activeSection === item.id
                  ? "text-light-neutral-1 dark:text-dark-neutral-1"
                  : "text-light-neutral-2 dark:text-dark-neutral-2 hover:text-light-neutral-1 dark:hover:text-dark-neutral-1",
              )}
              aria-label={item.label}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Theme toggle at bottom */}
        <div className="pt-6">
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
}
