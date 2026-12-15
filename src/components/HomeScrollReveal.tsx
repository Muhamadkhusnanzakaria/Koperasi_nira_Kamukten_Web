
"use client";

import { useEffect } from "react";

export default function HomeScrollReveal() {
  useEffect(() => {
    const page = document.querySelector(".home-page");

    if (!page) return;

    const selectors = [
      ".hero-copy",
      ".about-video",
      ".about-copy",
      ".center-heading",
      ".home-product-card",
      ".program-intro",
      ".program-card",
      ".news-intro",
      ".news-card",
      ".partners-copy",
      ".partner-carousel",
      ".partnership-cta",
    ];

    const elements = page.querySelectorAll(selectors.join(","));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    elements.forEach((element) => {
      element.classList.add("home-reveal");
    });

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });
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
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return null;
}
