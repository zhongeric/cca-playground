"use client";

import { useState } from "react";
import { Home, Info, Play, Code, HelpCircle, Menu, X } from "react-feather";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  icon: React.ReactNode;
  label: string;
}

const navItems: NavItem[] = [
  { id: "intro", icon: <Home size={20} />, label: "Introduction" },
  { id: "how-it-works", icon: <Info size={20} />, label: "How It Works" },
  { id: "examples", icon: <Play size={20} />, label: "Examples" },
  { id: "technical", icon: <Code size={20} />, label: "Technical Details" },
  { id: "faq", icon: <HelpCircle size={20} />, label: "FAQ" },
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
        className="fixed top-6 right-6 z-nav sm:hidden w-12 h-12 rounded-medium bg-light-surface-2 dark:bg-dark-surface-2 flex items-center justify-center shadow-light-short dark:shadow-dark-short"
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
          "fixed left-0 top-0 h-screen w-16 sm:w-14 bg-light-surface-2 dark:bg-dark-surface-2 border-r border-light-surface-3 dark:border-dark-surface-3 flex flex-col items-center py-6 z-nav transition-transform",
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full sm:translate-x-0",
        )}
      >
        {/* Navigation items */}
        <nav className="flex-1 flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={cn(
                "w-10 h-10 rounded-small flex items-center justify-center transition-colors",
                activeSection === item.id
                  ? "bg-light-accent-2 dark:bg-dark-accent-2 text-light-accent-1 dark:text-dark-accent-1"
                  : "text-light-neutral-2 dark:text-dark-neutral-2 hover:bg-light-surface-3 dark:hover:bg-dark-surface-3 hover:text-light-neutral-1 dark:hover:text-dark-neutral-1",
              )}
              aria-label={item.label}
              title={item.label}
            >
              {item.icon}
            </button>
          ))}
        </nav>

        {/* Theme toggle at bottom */}
        <div className="mt-auto">
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
}
