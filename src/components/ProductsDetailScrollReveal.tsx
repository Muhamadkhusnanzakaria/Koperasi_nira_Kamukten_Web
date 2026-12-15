"use client";

import { useEffect } from "react";

export default function ProductDetailScrollReveal() {
  useEffect(() => {
    const root = document.querySelector(".product-detail-page");

    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Section yang dianimasikan
    const revealTargets = root.querySelectorAll(`
      .product-detail-hero,
      .product-detail-highlights,
      .product-detail-about,
      .product-detail-specs,
      .product-detail-process,
      .product-detail-related,
      .product-detail-cta
    `);

    // Elemen yang muncul bergantian
    const staggerTargets = root.querySelectorAll(`
      .product-detail-hero,
      .product-detail-highlights,
      .product-detail-about__grid,
      .product-detail-spec-grid,
      .product-detail-related__grid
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
        rootMargin: "0px 0px -40px 0px",
      },
    );

    revealTargets.forEach((el) => observer.observe(el));
    staggerTargets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return null;
}
