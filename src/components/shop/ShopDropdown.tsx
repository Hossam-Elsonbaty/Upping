"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";

type ShopDropdownProps = {
  label: string;
  value?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  listbox?: boolean;
  panelLabel: string;
  className?: string;
};

export function ShopDropdown({
  label,
  value,
  open,
  onOpenChange,
  children,
  listbox = false,
  panelLabel,
  className = "",
}: ShopDropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>();

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open, onOpenChange]);

  useLayoutEffect(() => {
    if (!open) return;
    const positionPanel = () => {
      const bounds = rootRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const width = Math.min(320, window.innerWidth - 40);
      const isRtl = getComputedStyle(rootRef.current as HTMLDivElement).direction === "rtl";
      const desiredLeft = isRtl ? bounds.right - width : bounds.left;
      const left = Math.min(Math.max(20, desiredLeft), window.innerWidth - width - 20);
      setPanelStyle({ left, top: bounds.bottom + 8, width });
    };
    positionPanel();
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, true);
    return () => {
      window.removeEventListener("resize", positionPanel);
      window.removeEventListener("scroll", positionPanel, true);
    };
  }, [open]);

  const options = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
  const focusOption = (index: number) => options()[index]?.focus();
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onOpenChange(false);
      triggerRef.current?.focus();
      return;
    }

    if (!listbox || !open) return;
    const items = options();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      focusOption((currentIndex + direction + items.length) % items.length);
    } else if (event.key === "Home" && items.length) {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === "End" && items.length) {
      event.preventDefault();
      focusOption(items.length - 1);
    } else if ((event.key === "Enter" || event.key === " ") && currentIndex >= 0) {
      event.preventDefault();
      items[currentIndex].click();
    }
  };

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex ${className}`}
      onKeyDown={handleKeyDown}
      onClickCapture={(event) => {
        const target = event.target as HTMLElement;
        if (!listbox && !target.closest("[data-dropdown-close]")) return;
        if (listbox && !target.closest('[role="option"]')) return;
        requestAnimationFrame(() => {
          onOpenChange(false);
          triggerRef.current?.focus();
        });
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup={listbox ? "listbox" : "dialog"}
        aria-expanded={open}
        aria-label={value ? `${label}: ${value}` : label}
        onClick={() => onOpenChange(!open)}
        onKeyDown={(event) => {
          if (listbox && !open && (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onOpenChange(true);
            requestAnimationFrame(() => focusOption(0));
          }
        }}
        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border ${value ? "border-green-900 bg-green-100" : "border-border-input bg-white"} px-3 text-xs font-medium hover:border-green-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-900`}
      >
        <span>{label}{value ? <>: <bdi dir="auto">{value}</bdi></> : ""}</span>
        <Icon name="chevron" className={`h-3 w-3 text-muted transition-transform ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>
      {open ? (
        <div
          role={listbox ? "listbox" : "dialog"}
          aria-label={panelLabel}
          style={panelStyle}
          className="fixed z-40 max-h-[min(24rem,70vh)] overflow-y-auto rounded-2xl border border-sand-200 bg-sand-50 p-3 shadow-xl"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
