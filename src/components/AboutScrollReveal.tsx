
"use client";

import { useEffect } from "react";

export default function AboutScrollReveal() {
  useEffect(() => {
    const page = document.querySelector(".about-page");

    if (!page) return;

    const selectors = [
      ".about-page__heroContent",
      ".about-page__introImage",
      ".about-page__introText",
      ".about-page__sectionHeading",
      ".about-page__milestone",
      ".about-page__vmImage",
      ".about-page__vmContent",
      ".about-page__programCard",
      ".about-page__carousel",
      ".about-page__galleryMore",
      ".about-page__closingContent",
    ];

    const elements = page.querySelectorAll(selectors.join(","));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    elements.forEach((element) => {
      element.classList.add("about-reveal");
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
