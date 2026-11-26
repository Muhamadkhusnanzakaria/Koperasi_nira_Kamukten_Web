"use client";

import Image from "next/image";
import { useState } from "react";
import { Phone, Menu, X } from "lucide-react";

const navItems = [
  ["Beranda", "/"],
  ["Tentang Kami", "/tentang-kami"],
  ["Produk", "/produk"],
  ["Blog", "/blog"],
  ["Kontak", "/kontak"],
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
<header className="home-header">
  <div className="header-inner">
    <a href="/" className="brand" aria-label="Koperasi Nira Kamukten">
      <Image
        src="/assets/logo/logo-koperasi.png"
        alt="Logo Koperasi Nira Kamukten"
        width={220}
        height={65}
        priority
      />
    </a>
     <button
      className="mobile-menu-button"
      onClick={() => setMenuOpen((open) => !open)}
      aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
      aria-expanded={menuOpen}
    >
      {menuOpen ? <X /> : <Menu />}
    </button>
     <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Navigasi utama">
      {navItems.map(([label, href], index) => (
        <a
          href={href}
          key={label}
          className={index === 0 ? "nav-active" : ""}
          onClick={() => setMenuOpen(false)}
        >
          {label}
        </a>
      ))}
    </nav>
     <a className="header-contact" href="/kontak">
      <Phone size={14} />
      Hubungi Kami
    </a>
  </div>
</header>
  );
}
