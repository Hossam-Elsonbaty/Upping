"use client";

import { useEffect } from "react";

const targets = "h1:not(.sr-only), h2:not(.sr-only), [data-image-settle]";

export function StorefrontMotion() {
  useEffect(() => {
    const regions = document.querySelectorAll("main, footer");
    if (!("IntersectionObserver" in window) || !regions.length) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const registered = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!preference.matches) target.setAttribute("data-motion-entered", "");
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
