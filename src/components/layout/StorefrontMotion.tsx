"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const targets = "h1:not(.sr-only), h2:not(.sr-only), .product-card, [data-image-settle]";

export function StorefrontMotion() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const main = document.getElementById("main-content");
    if (preference.matches || !main?.animate) return;

    const transition = main.animate([{ opacity: 0.25 }, { opacity: 1 }], {
      duration: 520,
      easing: "ease-out",
    });
    transition.id = "storefront-page-enter";
    const stopForReducedMotion = () => {
      if (preference.matches) transition.cancel();
    };
    preference.addEventListener("change", stopForReducedMotion);
    return () => {
      transition.cancel();
      preference.removeEventListener("change", stopForReducedMotion);
    };
  }, [pathname]);

  useEffect(() => {
    const regions = document.querySelectorAll("main, footer");
    if (!("IntersectionObserver" in window) || !regions.length) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const registered = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          target.setAttribute("data-motion-pending", "");
          continue;
        }
        observer.unobserve(target);
        if (!preference.matches) target.setAttribute("data-motion-entered", target.hasAttribute("data-motion-pending") ? "scroll" : "");
        target.removeAttribute("data-motion-pending");
      }
    }, { threshold: 0.1 });

    const register = (element: Element) => {
      if (registered.has(element) || element.closest("[data-own-motion]")) return;
      registered.add(element);
      observer.observe(element);
    };
    const scan = (element: Element) => {
      if (element.matches(targets)) register(element);
      element.querySelectorAll(targets).forEach(register);
    };
    const updates = new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of removedNodes) {
          if (!(node instanceof Element) || node.isConnected) continue;
          if (registered.has(node)) observer.unobserve(node);
          node.querySelectorAll(targets).forEach((element) => observer.unobserve(element));
        }
        for (const node of addedNodes) {
          if (node instanceof Element && node.isConnected) scan(node);
        }
      }
    });

    regions.forEach((region) => {
      scan(region);
      updates.observe(region, { childList: true, subtree: true });
    });

    return () => {
      observer.disconnect();
      updates.disconnect();
    };
  }, []);

  return null;
}
