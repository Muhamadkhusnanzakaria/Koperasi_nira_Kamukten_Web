"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Phone, Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/providers/LanguageProvider";

const DEFAULT_LOGO = "/assets/logo/logo-koperasi.png";

export default function Header() {
  const pathname = usePathname();
  const { language, setLanguage } = useLanguage();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);

  const navItems = [
    { label: language === "id" ? "Beranda" : "Home", href: "/" },
    {
      label: language === "id" ? "Tentang Kami" : "About Us",
      href: "/tentang-kami",
    },
    { label: language === "id" ? "Produk" : "Products", href: "/produk" },
    { label: language === "id" ? "Blog" : "News", href: "/blog" },
    { label: language === "id" ? "Kontak" : "Contact", href: "/kontak" },
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadIdentity() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", "site_identity")
        .eq("is_public", true)
        .maybeSingle();

      if (!active || error || !data) return;

      const value = data.setting_value as { logo_url?: unknown } | null;

      if (typeof value?.logo_url === "string" && value.logo_url.trim()) {
        setLogoUrl(value.logo_url);
      }
    }

    loadIdentity();

    return () => {
      active = false;
    };
  }, []);

  function isActive(href: string) {
    if (!mounted || !pathname) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="home-header">
      <div className="header-inner">
        <Link
          href="/"
          className="brand"
          aria-label="Koperasi Nira Kamukten"
          onClick={() => setMenuOpen(false)}
        >
          <Image
            src={logoUrl}
            alt="Logo Koperasi Nira Kamukten"
            width={220}
            height={65}
            priority
            unoptimized={logoUrl.startsWith("http")}
          />
        </Link>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav
          id="main-navigation"
          className={`main-nav ${menuOpen ? "nav-open" : ""}`}
          aria-label={language === "id" ? "Navigasi utama" : "Main navigation"}
        >
          {navItems.map(({ label, href }) => (
            <Link
              href={href}
              key={href}
              className={isActive(href) ? "nav-active" : ""}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <div className="language-switcher" aria-label="Select language">
            <button
              type="button"
              className={language === "id" ? "language-active" : ""}
              onClick={() => setLanguage("id")}
              aria-pressed={language === "id"}
            >
              ID
            </button>
            <span>|</span>
            <button
              type="button"
              className={language === "en" ? "language-active" : ""}
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
            >
              EN
            </button>
          </div>

          <Link
            className="header-contact"
            href="https://wa.me/6282243607877?text=Saya%20mau%20bertanya"
            onClick={() => setMenuOpen(false)}
          >
            <Phone size={14} />
            {language === "id" ? "Hubungi Kami" : "Contact Us"}
          </Link>
        </div>
      </div>
    </header>
  );
}
