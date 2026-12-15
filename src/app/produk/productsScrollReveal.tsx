"use client";

import { useEffect } from "react";

export default function ProductsScrollReveal() {
  useEffect(() => {
    const root = document.querySelector(".products-page");
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const revealTargets = root.querySelectorAll(`
      .products-hero__copy,
      .products-value-strip,
      .products-catalog,
      .products-reasons,
      .products-process,
      .products-research,
      .products-cta
    `);

    const staggerTargets = root.querySelectorAll(`
      .products-grid,
      .products-reasons,
      .products-process__steps,
      .products-research__cards
    `);

    revealTargets.forEach((el) => {
      el.classList.add("reveal-pending");
    });

    staggerTargets.forEach((el) => {
      el.classList.add("reveal-stagger");
    });

    if (!("IntersectionObserver" in window)) {
      root
        .querySelectorAll(".reveal-pending, .reveal-stagger")
        .forEach((el) => el.classList.add("is-visible"));

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px",
      },
    );

    revealTargets.forEach((el) => observer.observe(el));
    staggerTargets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return null;
}
