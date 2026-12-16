"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Users,
  Newspaper,
  Mail,
  Image as ImageIcon,
  Settings,
  Search,
  Bell,
  ChevronDown,
  Upload,
  Save,
  Trash2,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
import "./settings.css";

type IdentitySettings = { site_name: string; logo_url: string };
type ContactSettings = { whatsapp: string; email: string; address: string };
type SocialSettings = {
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
};

const defaultIdentity: IdentitySettings = {
  site_name: "Koperasi Nira Kamukten",
  logo_url: "",
};
const defaultContact: ContactSettings = {
  whatsapp: "",
  email: "",
  address: "",
};
const defaultSocial: SocialSettings = {
  instagram: "",
  facebook: "",
  youtube: "",
  tiktok: "",
};

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Produk", href: "/admin/products", icon: Package },
  {
    label: "Struktur Kepengurusan",
    href: "/admin/Structure",
    icon: Users,
  },
  { label: "Pengumuman", href: "/admin/announcements", icon: Newspaper },
  { label: "Pesan Masuk", href: "/admin/messages", icon: Mail },
  { label: "Halaman Statis", href: "/admin/pages", icon: ImageIcon },
  {
    label: "Pengaturan",
    href: "/admin/settings",
    icon: Settings,
    active: true,
  },
];

function Sidebar() {
  return (
    <aside className="admin-sidebar">
      <Link href="/admin/dashboard" className="admin-brand">
        <span className="admin-brand__mark">✕</span>
        <span className="admin-brand__text">
          <strong>
            KOPERASI
            <br />
            NIRA KAMUKTEN
          </strong>
          <small>ADMIN PANEL</small>
        </span>
      </Link>
      <div className="admin-sidebar__label">MENU UTAMA</div>
      <nav className="admin-nav" aria-label="Navigasi admin">
        {navItems.map(({ label, href, icon: Icon, active }) => (
          <Link
            key={label}
            href={href}
            className={`admin-nav__item${active ? " is-active" : ""}`}
          >
            <Icon size={19} strokeWidth={1.9} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar__bottom">
        <div className="admin-sidebar__help">
          <span className="admin-help-icon">?</span>
          <div>
            <strong>Butuh bantuan?</strong>
            <small>Hubungi pengelola sistem</small>
          </div>
        </div>
        <div className="admin-user">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Admin Koperasi</small>
          </div>
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  return (
    <header className="admin-topbar">
      <div className="admin-topbar__title">
        <span>ADMINISTRATOR / MANAJEMEN WEBSITE</span>
        <h1>Pengaturan</h1>
      </div>
      <div className="admin-topbar__actions">
        <label className="admin-search">
          <Search size={17} />
          <input aria-label="Cari" placeholder="Cari menu atau konten..." />
          <kbd>⌘ K</kbd>
        </label>
        <button className="admin-icon-button" aria-label="Notifikasi">
          <Bell size={19} />
          <i />
        </button>
        <button className="admin-profile-button">
          <span className="admin-avatar admin-avatar--small">A</span>
          <span>Administrator</span>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export default function AdminSettingsPage() {
  const [identity, setIdentity] = useState(defaultIdentity);
  const [contact, setContact] = useState(defaultContact);
  const [social, setSocial] = useState(defaultSocial);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadSettings() {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from("site_settings")
        .select("setting_key, setting_value")
        .in("setting_key", ["site_identity", "site_contact", "site_social"]);

      if (!mounted) return;

      if (queryError) {
        setError(`Gagal memuat pengaturan: ${queryError.message}`);
        setLoading(false);
        return;
      }

      for (const row of data ?? []) {
        const value = asObject(row.setting_value);

        if (row.setting_key === "site_identity") {
          const next = {
            site_name: stringValue(value.site_name, defaultIdentity.site_name),
            logo_url: stringValue(value.logo_url),
          };
          setIdentity(next);
          setLogoPreview(next.logo_url);
        } else if (row.setting_key === "site_contact") {
          setContact({
            whatsapp: stringValue(value.whatsapp),
            email: stringValue(value.email),
            address: stringValue(value.address),
          });
        } else if (row.setting_key === "site_social") {
          setSocial({
            instagram: stringValue(value.instagram),
            facebook: stringValue(value.facebook),
            youtube: stringValue(value.youtube),
            tiktok: stringValue(value.tiktok),
          });
        }
      }

      setLoading(false);
    }

    loadSettings();
    return () => {
      mounted = false;
    };
  }, []);

  

  async function upsertSetting(
    supabase: ReturnType<typeof createClient>,
    key: string,
    value: Record<string, string>,
  ) {
    const { data: existing, error: lookupError } = await supabase
      .from("site_settings")
      .select("id")
      .eq("setting_key", key)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (existing) {
      const { error: updateError } = await supabase
        .from("site_settings")
        .update({ setting_value: value, is_public: true })
        .eq("id", existing.id);
      if (updateError) throw updateError;
    } else {
      const { error: insertError } = await supabase
        .from("site_settings")
        .insert({ setting_key: key, setting_value: value, is_public: true });
      if (insertError) throw insertError;
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();
      let logoUrl = identity.logo_url;

      if (logoFile) {
        const extension =
          logoFile.name.split(".").pop()?.toLowerCase() || "png";
        const safeExtension = /^[a-z0-9]+$/.test(extension) ? extension : "png";
        const path = `settings/site-logo-${Date.now()}.${safeExtension}`;

        const { error: uploadError } = await supabase.storage
          .from("website-media")
          .upload(path, logoFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: logoFile.type || undefined,
          });
        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from("website-media")
          .getPublicUrl(path);
        logoUrl = publicData.publicUrl;
      }

      await upsertSetting(supabase, "site_identity", {
        site_name: identity.site_name.trim(),
        logo_url: logoUrl,
      });
      await upsertSetting(supabase, "site_contact", {
        whatsapp: contact.whatsapp.trim(),
        email: contact.email.trim(),
        address: contact.address.trim(),
      });
      await upsertSetting(supabase, "site_social", {
        instagram: social.instagram.trim(),
        facebook: social.facebook.trim(),
        youtube: social.youtube.trim(),
        tiktok: social.tiktok.trim(),
      });

      setIdentity((current) => ({ ...current, logo_url: logoUrl }));
      setLogoFile(null);
      setSuccess("Pengaturan berhasil disimpan.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Terjadi kesalahan yang tidak diketahui.";
      setError(`Gagal menyimpan pengaturan: ${message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-dashboard">
      <Sidebar />
      <div className="admin-main">
        <Topbar />
        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">KONFIGURASI WEBSITE</span>
              <h2>Pengaturan Website</h2>
              <p>Kelola logo, informasi kontak, dan media sosial koperasi.</p>
            </div>
          </section>

          <form className="settings-form" onSubmit={handleSubmit}>
            <section className="admin-panel settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <span className="admin-panel__eyebrow">
                    IDENTITAS WEBSITE
                  </span>
                  <h2>Logo dan Nama Website</h2>
                  <p>Logo utama untuk identitas website koperasi.</p>
                </div>
              </div>

              <div className="settings-logo-layout">
                <div className="settings-logo-preview">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Pratinjau logo website" />
                  ) : (
                    <ImageIcon size={34} />
                  )}
                </div>
                <div className="settings-logo-control">
                  <label className="settings-upload-button">
                    <Upload size={15} /> Pilih Logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        if (file.size > 2 * 1024 * 1024) {
                          setError("Ukuran logo maksimal 2 MB.");
                          event.target.value = "";
                          return;
                        }
                        setError("");
                        setLogoFile(file);
                        setLogoPreview(URL.createObjectURL(file));
                      }}
                    />
                  </label>
                  {logoFile && (
                    <button
                      type="button"
                      className="settings-remove-logo"
                      onClick={() => {
                        setLogoFile(null);
                        setLogoPreview(identity.logo_url);
                      }}
                    >
                      <Trash2 size={13} /> Batalkan logo baru
                    </button>
                  )}
                  <small>PNG, JPG, WEBP, atau SVG. Maksimal 2 MB.</small>
                </div>
              </div>

              <div className="settings-field">
                <label htmlFor="site-name">Nama Website</label>
                <input
                  id="site-name"
                  value={identity.site_name}
                  onChange={(event) =>
                    setIdentity({ ...identity, site_name: event.target.value })
                  }
                  maxLength={150}
                  required
                />
              </div>
            </section>

            <section className="admin-panel settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <span className="admin-panel__eyebrow">INFORMASI PUBLIK</span>
                  <h2>Informasi Kontak</h2>
                  <p>
                    Informasi yang dapat digunakan pengunjung untuk menghubungi
                    koperasi.
                  </p>
                </div>
              </div>
              <div className="settings-field-grid">
                <div className="settings-field">
                  <label htmlFor="contact-whatsapp">Nomor WhatsApp</label>
                  <input
                    id="contact-whatsapp"
                    value={contact.whatsapp}
                    onChange={(event) =>
                      setContact({ ...contact, whatsapp: event.target.value })
                    }
                    placeholder="Contoh: 628123456789"
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contact.email}
                    onChange={(event) =>
                      setContact({ ...contact, email: event.target.value })
                    }
                    placeholder="email@koperasi.id"
                  />
                </div>
                <div className="settings-field settings-field--full">
                  <label htmlFor="contact-address">Alamat</label>
                  <textarea
                    id="contact-address"
                    rows={3}
                    value={contact.address}
                    onChange={(event) =>
                      setContact({ ...contact, address: event.target.value })
                    }
                    placeholder="Masukkan alamat koperasi..."
                  />
                </div>
              </div>
            </section>

            <section className="admin-panel settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <span className="admin-panel__eyebrow">KANAL DIGITAL</span>
                  <h2>Media Sosial</h2>
                  <p>Masukkan tautan akun media sosial resmi koperasi.</p>
                </div>
              </div>
              <div className="settings-field-grid">
                <div className="settings-field">
                  <label htmlFor="social-instagram">Instagram</label>
                  <input
                    id="social-instagram"
                    type="url"
                    value={social.instagram}
                    onChange={(event) =>
                      setSocial({ ...social, instagram: event.target.value })
                    }
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="social-facebook">Facebook</label>
                  <input
                    id="social-facebook"
                    type="url"
                    value={social.facebook}
                    onChange={(event) =>
                      setSocial({ ...social, facebook: event.target.value })
                    }
                    placeholder="https://facebook.com/..."
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="social-youtube">YouTube</label>
                  <input
                    id="social-youtube"
                    type="url"
                    value={social.youtube}
                    onChange={(event) =>
                      setSocial({ ...social, youtube: event.target.value })
                    }
                    placeholder="https://youtube.com/..."
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="social-tiktok">TikTok</label>
                  <input
                    id="social-tiktok"
                    type="url"
                    value={social.tiktok}
                    onChange={(event) =>
                      setSocial({ ...social, tiktok: event.target.value })
                    }
                    placeholder="https://tiktok.com/@..."
                  />
                </div>
              </div>
            </section>

            {error && (
              <div className="settings-feedback settings-feedback--error">
                {error}
              </div>
            )}
            {success && (
              <div className="settings-feedback settings-feedback--success">
                {success}
              </div>
            )}

            <div className="settings-submit-row">
              <button type="submit" disabled={saving || loading}>
                <Save size={15} />
                {loading
                  ? "Memuat..."
                  : saving
                    ? "Menyimpan..."
                    : "Simpan Pengaturan"}
              </button>
            </div>
          </form>

          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Pengaturan Website</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
