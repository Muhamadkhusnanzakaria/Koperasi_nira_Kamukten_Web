
"use client";

import { useEffect } from "react";

export default function ContactScrollReveal() {
  useEffect(() => {
    const page = document.querySelector(".contact-page");

    if (!page) return;

    const elements = page.querySelectorAll(
      [
        ".contact-hero__copy",
        ".contact-info-item",
        ".contact-form-card",
        ".contact-location",
        ".contact-partnership",
      ].join(",")
    );

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    elements.forEach((element) => {
      element.classList.add("contact-reveal");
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
