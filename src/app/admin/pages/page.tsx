"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Users,
  FileText,
  Newspaper,
  Mail,
  Image as ImageIcon,
  Settings,
  Search,
  Bell,
  ChevronDown,
  Eye,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  CalendarDays,
  FileStack,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
import "./pages.css";

type StaticPage = {
  id: string;
  title: string;
  slug: string;
  content: Record<string, unknown> | null;
  status: string;
  created_at: string;
  updated_at: string;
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
  {
    label: "Halaman Statis",
    href: "/admin/pages",
    icon: ImageIcon,
    active: true,
  },
  { label: "Pengaturan", href: "/admin/settings", icon: Settings },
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
        <span>ADMINISTRATOR / MANAJEMEN KONTEN</span>
        <h1>Halaman Statis</h1>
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

export default function AdminStaticPagesPage() {
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchPages() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error: fetchError } = await supabase
        .from("static_pages")
        .select("*")
        .eq("status", "published")
        .order("updated_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setPages([]);
      } else {
        setPages((data ?? []) as StaticPage[]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data halaman.",
      );
      setPages([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadPages() {
      try {
        const supabase = createClient();

        const { data, error: fetchError } = await supabase
          .from("static_pages")
          .select("*")
          .eq("status", "published")
          .order("updated_at", { ascending: false });

        if (!isMounted) return;

        if (fetchError) {
          setError(fetchError.message);
          setPages([]);
        } else {
          setPages((data ?? []) as StaticPage[]);
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error ? err.message : "Gagal mengambil data halaman.",
        );
        setPages([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadPages();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleDelete(page: StaticPage) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus halaman "${page.title}"?\\n\\nHalaman yang dihapus tidak dapat dikembalikan.`,
    );
    if (!confirmed) return;

    setDeletingId(page.id);
    setError("");
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("static_pages")
      .delete()
      .eq("id", page.id);

    if (deleteError) {
      setError(`Gagal menghapus halaman: ${deleteError.message}`);
      setDeletingId(null);
      return;
    }
    await fetchPages();
    setDeletingId(null);
  }

  const filteredPages = pages.filter((page) => {
    const keyword = search.toLowerCase();
    return (
      page.title.toLowerCase().includes(keyword) ||
      page.slug.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="admin-dashboard">
      <Sidebar />
      <div className="admin-main">
        <Topbar />
        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">
                MANAJEMEN INFORMASI WEBSITE
              </span>
              <h2>Kelola Halaman Statis</h2>
              <p>Kelola halaman informasi Koperasi Nira Kamukten.</p>
            </div>
            <Link href="/" target="_blank" className="admin-view-site">
              <Eye size={16} />
              Lihat Website
            </Link>
          </section>

          <section className="static-page-stat-grid">
            <article className="static-page-stat-card">
              <span>Total Halaman</span>
              <strong>{pages.length}</strong>
              <small>Halaman tersimpan dan diterbitkan</small>
            </article>
            <article className="static-page-stat-card">
              <span>Status Publikasi</span>
              <strong>Published</strong>
              <small>Setiap halaman langsung tayang setelah disimpan</small>
            </article>
          </section>

          <section className="admin-panel static-page-list-panel">
            <div className="static-page-list-heading">
              <div>
                <span className="admin-panel__eyebrow">DATABASE WEBSITE</span>
                <h2>Daftar Halaman</h2>
                <p>Halaman yang tersimpan di database Supabase.</p>
              </div>
              <div className="static-page-heading-actions">
                <button
                  type="button"
                  className="static-page-refresh-button"
                  onClick={() => void fetchPages()}
                  disabled={loading}
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
                <Link
                  href="/admin/pages/new"
                  className="static-page-add-button"
                >
                  <Plus size={15} />
                  Tambah Halaman
                </Link>
              </div>
            </div>

            <div className="static-page-toolbar">
              <input
                type="search"
                placeholder="Cari judul atau slug halaman..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {loading ? (
              <div className="static-page-message">Memuat data halaman...</div>
            ) : error ? (
              <div className="static-page-message static-page-error">
                <strong>Terjadi kesalahan.</strong>
                <p>{error}</p>
                <button type="button" onClick={() => void fetchPages()}>
                  Coba Lagi
                </button>
              </div>
            ) : filteredPages.length === 0 ? (
              <div className="static-page-message">
                <FileStack size={32} />
                <strong>
                  {pages.length === 0
                    ? "Belum ada halaman statis"
                    : "Halaman tidak ditemukan"}
                </strong>
                <p>
                  {pages.length === 0
                    ? "Klik Tambah Halaman untuk membuat halaman pertama."
                    : "Coba kata kunci pencarian lain."}
                </p>
              </div>
            ) : (
              <div className="static-page-table-wrap">
                <table className="static-page-table">
                  <thead>
                    <tr>
                      <th>Halaman</th>
                      <th>Slug</th>
                      <th>Status</th>
                      <th>Diperbarui</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPages.map((page) => (
                      <tr key={page.id}>
                        <td>
                          <div className="static-page-table-name">
                            <span className="static-page-icon">
                              <FileText size={19} />
                            </span>
                            <div>
                              <strong>{page.title}</strong>
                              <small>Halaman informasi</small>
                            </div>
                          </div>
                        </td>
                        <td>/{page.slug}</td>
                        <td>
                          <span className="static-page-status">Published</span>
                        </td>
                        <td>
                          <span className="static-page-date">
                            <CalendarDays size={14} />
                            {new Date(page.updated_at).toLocaleDateString(
                              "id-ID",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </td>
                        <td>
                          <div className="static-page-action-buttons">
                            <Link
                              href={`/admin/pages/${page.id}/edit`}
                              className="static-page-edit-button"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="static-page-delete-button"
                              onClick={() => void handleDelete(page)}
                              disabled={deletingId === page.id}
                            >
                              <Trash2 size={13} />
                              {deletingId === page.id
                                ? "Menghapus..."
                                : "Hapus"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Manajemen Halaman Statis</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
