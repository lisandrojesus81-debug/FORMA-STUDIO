"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Theme from "@/components/ui/Theme";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 pt-5 md:px-8 md:pt-7">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="liquid-glass relative mx-auto flex h-[68px] max-w-[1180px] items-center justify-between rounded-full border border-[#C7B99F]/[0.13] bg-[#191A18]/65 px-6 shadow-[0_8px_40px_rgba(0,0,0,0.16)] backdrop-blur-2xl md:px-8"
      >
        <a
          href="/"
          aria-label="FORMA Studio - Home"
          onClick={() => setMenuOpen(false)}
          className="group flex shrink-0 items-center"
        >
          <span className="text-[25px] font-semibold tracking-[-0.085em] text-[#D8D2C7] transition-opacity duration-300 group-hover:opacity-70">
            FORMA<span className="text-[#B88A65]">.</span>
          </span>
        </a>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 xl:flex">
          {links.map((link, index) => (
            <motion.a
              key={link.label}
              href={link.href}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.07, duration: 0.5 }}
              className="group relative py-2 text-[11px] font-medium tracking-[0.04em] text-[#A9A397] transition-colors duration-300 hover:text-[#C7B99F]"
            >
              {link.label}
              <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#B88A65] transition-all duration-500 group-hover:w-full" />
            </motion.a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Theme />
          <a
            href="/login"
            className="hidden rounded-full px-3 py-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#D8D2C7] transition-colors hover:text-[#B88A65] md:inline-flex"
          >
            Sign in
          </a>
          <a
            href="/register"
            className="hidden items-center gap-2 rounded-full border border-[#B88A65]/40 bg-[#B88A65]/[0.12] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D8D2C7] transition-all duration-300 hover:border-[#C7B99F] hover:bg-[#B88A65] hover:text-[#111211] md:inline-flex"
          >
            Create account <span className="text-sm">↗</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="ml-4 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[#D8D2C7] xl:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
          <span className="flex w-[18px] flex-col gap-[5px]">
            <motion.span
              animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 3 : 0 }}
              className="h-px w-full bg-[#B88A65]"
            />
            <motion.span
              animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -3 : 0 }}
              className="h-px w-full bg-[#B88A65]"
            />
          </span>
        </button>
      </motion.div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="liquid-glass mx-auto mt-3 max-w-[1180px] overflow-hidden rounded-[28px] border border-[#C7B99F]/[0.13] bg-[#191A18]/90 p-5 shadow-2xl backdrop-blur-2xl xl:hidden"
          >
            <nav className="flex flex-col">
              {links.map((link, index) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="flex items-center justify-between border-b border-[#C7B99F]/[0.10] py-4 text-lg font-medium tracking-tight text-[#D8D2C7] transition-colors hover:text-[#B88A65]"
                >
                  {link.label}
                  <span className="text-sm text-[#85877D]">↗</span>
                </motion.a>
              ))}
            </nav>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center rounded-full border border-[#C7B99F]/20 px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D8D2C7] transition-colors hover:border-[#B88A65]"
              >
                Sign in
              </a>
              <a
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center rounded-full bg-[#B88A65] px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111211] transition-colors hover:bg-[#C7B99F]"
              >
                Create account ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
