"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PenLine, History, Sparkles, Menu, X, Flame } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

const navItems = [
  { href: "/", label: "生成文章", icon: PenLine },
  { href: "/trending", label: "热点追踪", icon: Flame },
  { href: "/history", label: "历史文章", icon: History },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-card-bg border border-border shadow-sm"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          "fixed top-0 left-0 h-full w-64 bg-sidebar-bg border-r border-border z-40 flex flex-col transition-transform duration-200",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Sparkles className="text-primary" size={24} />
            <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-xiaohongshu bg-clip-text text-transparent">
              爆款生成器
            </h1>
          </div>
          <p className="text-xs text-muted mt-1">微信公众号 & 小红书</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-white shadow-md shadow-primary/25"
                    : "text-muted hover:bg-accent hover:text-foreground"
                )}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <p className="text-xs text-muted text-center">
            Powered by DeepSeek AI
          </p>
        </div>
      </aside>
    </>
  );
}
