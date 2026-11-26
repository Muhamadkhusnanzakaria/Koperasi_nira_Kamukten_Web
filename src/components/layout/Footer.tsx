
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, Mail, Phone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/providers/LanguageProvider";

const DEFAULT_LOGO = "/assets/logo/logo-koperasi.png";

type ContactSettings = {
  whatsapp: string;
  email: string;
  address: string;
};

type SocialSettings = {
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
};

const emptyContact: ContactSettings = {
  whatsapp: "",
  email: "",
  address: "",
};

const emptySocial: SocialSettings = {
  instagram: "",
  facebook: "",
  youtube: "",
  tiktok: "",
};

function normalizePhone(value: string) {
  return value.replace(/[^\d+]/g, "");
}

export default function Footer() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [contact, setContact] = useState(emptyContact);
  const [social, setSocial] = useState(emptySocial);

  const navItems = [
    [isEnglish ? "Home" : "Beranda", "/"],
    [isEnglish ? "About Us" : "Tentang Kami", "/tentang-kami"],
    [isEnglish ? "Products" : "Produk", "/produk"],
    [isEnglish ? "News" : "Blog", "/blog"],
    [isEnglish ? "Contact" : "Kontak", "/kontak"],
  ] as const;

  useEffect(() => {
    let active = true;

    async function loadFooterSettings() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("site_settings")
        .select("setting_key, setting_value")
        .eq("is_public", true)
        .in("setting_key", [
          "site_identity",
          "site_contact",
          "site_social",
        ]);

      if (!active || error) return;

      for (const row of data ?? []) {
        const value =
          row.setting_value && typeof row.setting_value === "object"
            ? (row.setting_value as Record<string, unknown>)
            : {};

        const getString = (key: string) =>
          typeof value[key] === "string"
            ? (value[key] as string)
            : "";

        if (row.setting_key === "site_identity") {
          const nextLogo = getString("logo_url");
          if (nextLogo) setLogoUrl(nextLogo);
        }

        if (row.setting_key === "site_contact") {
          setContact({
            whatsapp: getString("whatsapp"),
            email: getString("email"),
            address: getString("address"),
          });
        }

        if (row.setting_key === "site_social") {
          setSocial({
            instagram: getString("instagram"),
            facebook: getString("facebook"),
            youtube: getString("youtube"),
            tiktok: getString("tiktok"),
          });
        }
      }
    }

    loadFooterSettings();

    return () => {
      active = false;
    };
  }, []);

  const whatsappNumber = normalizePhone(contact.whatsapp);

  const socialLinks = [
    { key: "instagram", href: social.instagram, label: "Instagram", text: "ig" },
    { key: "facebook", href: social.facebook, label: "Facebook", text: "f" },
    { key: "youtube", href: social.youtube, label: "YouTube", text: "▶" },
    { key: "tiktok", href: social.tiktok, label: "TikTok", text: "♪" },
  ].filter((item) => item.href.trim());

  return (
    <footer className="home-footer" id="kontak">
      <div className="footer-grid">
        <div className="footer-about">
          <Image
            src={logoUrl}
            alt="Logo Koperasi Nira Kamukten"
            width={200}
            height={60}
            unoptimized={logoUrl.startsWith("http")}
          />

          <p>
            {isEnglish
              ? "A coconut sugar farmers' cooperative focused on farmer empowerment, sustainable production, and community welfare."
              : "Koperasi petani gula kelapa yang berfokus pada pemberdayaan petani, produksi berkelanjutan, dan kesejahteraan masyarakat."}
          </p>
        </div>

        <div className="footer-column">
          <h3>{isEnglish ? "Navigation" : "Navigasi"}</h3>

          {navItems.map(([label, href]) => (
            <Link href={href} key={href}>
              {label}
            </Link>
          ))}
        </div>

        <div className="footer-column footer-contact">
          <h3>{isEnglish ? "Contact Us" : "Kontak Kami"}</h3>

          {contact.address && (
            <p>
              <MapPin size={15} />
              <span>{contact.address}</span>
            </p>
          )}

          {contact.email && (
            <p>
              <Mail size={15} />
              <a href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </p>
          )}

          {contact.whatsapp && (
            <p>
              <Phone size={15} />
              <a
                href={`https://wa.me/${whatsappNumber.replace(/^\+/, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                {contact.whatsapp}
              </a>
            </p>
          )}
        </div>

        {socialLinks.length > 0 && (
          <div className="footer-column social-column">
            <h3>{isEnglish ? "Follow Us" : "Ikuti Kami"}</h3>

            <div className="social-links">
              {socialLinks.map((item) => (
                <a
                  href={item.href}
                  key={item.key}
                  aria-label={item.label}
                  target="_blank"
                  rel="noreferrer"
                >
                  {item.text}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Koperasi Nira Kamukten.{" "}
          {isEnglish ? "All rights reserved." : "Hak cipta dilindungi."}
        </span>

        <div>
          <Link href="/kebijakan-privasi">
            {isEnglish ? "Privacy Policy" : "Kebijakan Privasi"}
          </Link>

          <i />

          <Link href="/syarat-ketentuan">
            {isEnglish ? "Terms & Conditions" : "Syarat & Ketentuan"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
