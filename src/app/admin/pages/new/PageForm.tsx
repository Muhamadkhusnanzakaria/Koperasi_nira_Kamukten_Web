"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, LayoutDashboard, Package, FileText, Newspaper, Mail,
  Image as ImageIcon, Settings, Search, Bell, ChevronDown, Plus, Trash2,
  Save, GripVertical,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";
import "../../admin.css";
import "../pages.css";

type ContentSection = {
  id: string;
  heading: string;
  body: string;
};

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Produk", href: "/admin/products", icon: Package },
  { label: "Penelitian", href: "/admin/research", icon: FileText },
  { label: "Pengumuman", href: "/admin/announcements", icon: Newspaper },
  { label: "Pesan Masuk", href: "/admin/messages", icon: Mail },
  { label: "Halaman Statis", href: "/admin/pages", icon: ImageIcon, active: true },
  { label: "Pengaturan", href: "/admin/settings", icon: Settings },
];

function Sidebar() {
  return (
    <aside className="admin-sidebar">
      <Link href="/admin/dashboard" className="admin-brand">
        <span className="admin-brand__mark">✕</span>
        <span className="admin-brand__text">
          <strong>KOPERASI<br />NIRA KAMUKTEN</strong>
          <small>ADMIN PANEL</small>
        </span>
      </Link>
      <div className="admin-sidebar__label">MENU UTAMA</div>
      <nav className="admin-nav" aria-label="Navigasi admin">
        {navItems.map(({ label, href, icon: Icon, active }) => (
          <Link key={label} href={href} className={`admin-nav__item${active ? " is-active" : ""}`}>
            <Icon size={19} strokeWidth={1.9} /><span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar__bottom">
        <div className="admin-sidebar__help">
          <span className="admin-help-icon">?</span>
          <div><strong>Butuh bantuan?</strong><small>Hubungi pengelola sistem</small></div>
        </div>
        <div className="admin-user">
          <div className="admin-avatar">A</div>
          <div><strong>Administrator</strong><small>Admin Koperasi</small></div>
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
        <span>ADMINISTRATOR / MANAJEMEN KONTEN</span>
        <h1>Tambah Halaman</h1>
      </div>
      <div className="admin-topbar__actions">
        <label className="admin-search">
          <Search size={17} /><input aria-label="Cari" placeholder="Cari menu atau konten..." /><kbd>⌘ K</kbd>
        </label>
        <button className="admin-icon-button" aria-label="Notifikasi"><Bell size={19} /><i /></button>
        <button className="admin-profile-button">
          <span className="admin-avatar admin-avatar--small">A</span><span>Administrator</span><ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function PageForm() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [sections, setSections] = useState<ContentSection[]>([
    { id: "section-1", heading: "", body: "" },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const publicPath = useMemo(() => (slug ? `/${slug}` : "/nama-halaman"), [slug]);

  function updateSection(id: string, field: "heading" | "body", value: string) {
    setSections((current) =>
      current.map((section) => section.id === id ? { ...section, [field]: value } : section),
    );
  }

  function addSection() {
    setSections((current) => [
      ...current,
      { id: `section-${Date.now()}-${current.length}`, heading: "", body: "" },
    ]);
  }

  function removeSection(id: string) {
    setSections((current) => current.filter((section) => section.id !== id));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanTitle = title.trim();
    const cleanSlug = slugify(slug);

    if (!cleanTitle) {
      setError("Judul halaman wajib diisi.");
      return;
    }
    if (!cleanSlug) {
      setError("Slug halaman wajib diisi dan harus memiliki karakter yang valid.");
      return;
    }
    if (!sections.some((section) => section.body.trim())) {
      setError("Isi setidaknya satu bagian konten halaman.");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const content = {
      sections: sections
        .filter((section) => section.heading.trim() || section.body.trim())
        .map(({ heading, body }) => ({
          type: "text",
          heading: heading.trim(),
          body: body.trim(),
        })),
    };

    const { error: insertError } = await supabase.from("static_pages").insert({
      title: cleanTitle,
      slug: cleanSlug,
      content,
      status: "published",
    });

    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "Slug tersebut sudah digunakan. Silakan gunakan slug lain."
          : `Gagal menyimpan halaman: ${insertError.message}`,
      );
      setSaving(false);
      return;
    }

    window.location.href = "/admin/pages";
  }

  return (
    <div className="admin-dashboard">
      <Sidebar />
      <div className="admin-main">
        <Topbar />
        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">MANAJEMEN INFORMASI WEBSITE</span>
              <h2>Tambah Halaman Statis</h2>
              <p>Buat halaman informasi baru untuk website Koperasi Nira Kamukten.</p>
            </div>
          </section>

          <section className="admin-panel static-page-form-panel">
            <div className="static-page-form-heading">
              <div>
                <span className="admin-panel__eyebrow">KONTEN WEBSITE</span>
                <h2>Informasi Halaman</h2>
                <p>Halaman akan langsung diterbitkan setelah disimpan.</p>
              </div>
              <Link href="/admin/pages" className="static-page-back-link"><ArrowLeft size={14} />Kembali</Link>
            </div>

            <form className="static-page-form" onSubmit={handleSubmit}>
              <div className="static-page-form-field">
                <label htmlFor="page-title">Judul Halaman *</label>
                <input
                  id="page-title"
                  value={title}
                  onChange={(event) => {
                    const value = event.target.value;
                    setTitle(value);
                    if (!slugEdited) setSlug(slugify(value));
                  }}
                  placeholder="Contoh: Tentang Kami"
                  maxLength={150}
                  required
                />
              </div>

              <div className="static-page-form-field">
                <label htmlFor="page-slug">Slug / URL *</label>
                <div className="static-page-slug-input">
                  <span>/</span>
                  <input
                    id="page-slug"
                    value={slug}
                    onChange={(event) => {
                      setSlug(slugify(event.target.value));
                      setSlugEdited(true);
                    }}
                    placeholder="tentang-kami"
                    maxLength={150}
                    required
                  />
                </div>
                <small>URL halaman: {publicPath}</small>
              </div>

              <div className="static-page-section-header">
                <div>
                  <h3>Konten Halaman</h3>
                  <p>Susun isi halaman menjadi beberapa bagian teks.</p>
                </div>
                <button type="button" className="static-page-add-section" onClick={addSection}>
                  <Plus size={14} />Tambah Bagian
                </button>
              </div>

              {sections.map((section, index) => (
                <article className="static-page-content-section" key={section.id}>
                  <div className="static-page-content-section-heading">
                    <span><GripVertical size={15} />Bagian {index + 1}</span>
                    {sections.length > 1 && (
                      <button type="button" onClick={() => removeSection(section.id)} aria-label={`Hapus bagian ${index + 1}`}>
                        <Trash2 size={14} />Hapus
                      </button>
                    )}
                  </div>
                  <div className="static-page-form-field">
                    <label htmlFor={`section-heading-${section.id}`}>Subjudul</label>
                    <input
                      id={`section-heading-${section.id}`}
                      value={section.heading}
                      onChange={(event) => updateSection(section.id, "heading", event.target.value)}
                      placeholder="Contoh: Sejarah Koperasi"
                      maxLength={180}
                    />
                  </div>
                  <div className="static-page-form-field">
                    <label htmlFor={`section-body-${section.id}`}>Isi Konten *</label>
                    <textarea
                      id={`section-body-${section.id}`}
                      value={section.body}
                      onChange={(event) => updateSection(section.id, "body", event.target.value)}
                      placeholder="Tuliskan isi bagian ini..."
                      rows={7}
                    />
                    <small>Gunakan baris baru untuk memisahkan paragraf.</small>
                  </div>
                </article>
              ))}

              <div className="static-page-publish-note">
                <strong>Publikasi otomatis</strong>
                <span>Setelah tombol Simpan diklik, halaman langsung berstatus Published.</span>
              </div>

              {error && <div className="static-page-form-error">{error}</div>}

              <div className="static-page-form-actions">
                <Link href="/admin/pages" className="static-page-cancel-button">Batal</Link>
                <button type="submit" disabled={saving}>
                  <Save size={15} />{saving ? "Menyimpan..." : "Simpan & Terbitkan"}
                </button>
              </div>
            </form>
          </section>

          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Tambah Halaman</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
