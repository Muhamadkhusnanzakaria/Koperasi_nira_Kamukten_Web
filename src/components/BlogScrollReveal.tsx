
"use client";

import { useEffect } from "react";

export default function BlogScrollReveal() {
  useEffect(() => {
    const roots = document.querySelectorAll(
      ".blog-page, .blog-detail-page"
    );

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const revealSelectors = [
      ".blog-hero__copy",
      ".blog-featured",
      ".blog-section-heading",
      ".blog-listing",
      ".blog-newsletter",

      ".blog-detail__header",
      ".blog-detail__cover",
      ".blog-detail__content",
      ".blog-detail__sidebar",
      ".blog-detail-related",
    ];

    const staggerSelectors = [
      ".blog-grid",
      ".blog-detail-related .blog-grid",
      ".blog-detail__sidebar",
    ];

    const revealTargets: Element[] = [];
    const staggerTargets: Element[] = [];

    roots.forEach((root) => {
      revealSelectors.forEach((selector) => {
        root.querySelectorAll(selector).forEach((el) => {
          if (!revealTargets.includes(el)) {
            revealTargets.push(el);
          }
        });
      });

      staggerSelectors.forEach((selector) => {
        root.querySelectorAll(selector).forEach((el) => {
          if (!staggerTargets.includes(el)) {
            staggerTargets.push(el);
          }
        });
      });
    });

    revealTargets.forEach((el) =>
      el.classList.add("blog-reveal")
    );

    staggerTargets.forEach((el) =>
      el.classList.add("blog-reveal-stagger")
    );

    if (!("IntersectionObserver" in window)) {
      [...revealTargets, ...staggerTargets].forEach((el) =>
        el.classList.add("is-visible")
      );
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
        rootMargin: "0px 0px -35px 0px",
      }
    );

    [...revealTargets, ...staggerTargets].forEach((el) =>
      observer.observe(el)
    );

    return () => observer.disconnect();
  }, []);

  return null;
}
