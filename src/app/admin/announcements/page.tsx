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
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
import "./announcements.css";

type Announcement = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  status: string;
  published_at: string | null;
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
  {
    label: "Pengumuman",
    href: "/admin/announcements",
    icon: Newspaper,
    active: true,
  },
  { label: "Pesan Masuk", href: "/admin/messages", icon: Mail },
  { label: "Halaman Statis", href: "/admin/pages", icon: ImageIcon },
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
        <h1>Pengumuman</h1>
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

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchAnnouncements() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
        setAnnouncements([]);
      } else {
        setAnnouncements((data ?? []) as Announcement[]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data pengumuman.",
      );
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadAnnouncements() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("announcements")
          .select("*")
          .order("created_at", { ascending: false });

        if (!isMounted) return;

        if (error) {
          setError(error.message);
          setAnnouncements([]);
        } else {
          setAnnouncements((data ?? []) as Announcement[]);
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil data pengumuman.",
        );
        setAnnouncements([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadAnnouncements();

    return () => {
      isMounted = false;
    };
  }, []);

  function getStoragePath(imageUrl: string | null) {
    if (!imageUrl) return null;

    const marker = "/storage/v1/object/public/website-media/";
    const markerIndex = imageUrl.indexOf(marker);

    if (markerIndex === -1) return null;

    return decodeURIComponent(imageUrl.slice(markerIndex + marker.length));
  }

  async function handleDeleteAnnouncement(announcement: Announcement) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus pengumuman "${announcement.title}"?\n\nData dan foto terkait akan dihapus. Tindakan ini tidak dapat dibatalkan.`,
    );

    if (!confirmed) return;

    setDeletingId(announcement.id);
    setError("");

    const supabase = createClient();

    const { error: deleteError } = await supabase
      .from("announcements")
      .delete()
      .eq("id", announcement.id);

    if (deleteError) {
      setError(`Gagal menghapus pengumuman: ${deleteError.message}`);
      setDeletingId(null);
      return;
    }

    const storagePath = getStoragePath(announcement.image_url);

    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from("website-media")
        .remove([storagePath]);

      if (storageError) {
        alert(
          `Pengumuman berhasil dihapus, tetapi foto gagal dihapus dari Storage: ${storageError.message}`,
        );
      }
    }

    await fetchAnnouncements();
    setDeletingId(null);
  }

  const filteredAnnouncements = announcements.filter((announcement) => {
    const keyword = search.toLowerCase();

    return (
      announcement.title.toLowerCase().includes(keyword) ||
      announcement.slug.toLowerCase().includes(keyword)
    );
  });

  const publishedCount = announcements.filter(
    (announcement) => announcement.status === "published",
  ).length;

  const draftCount = announcements.filter(
    (announcement) => announcement.status === "draft",
  ).length;

  return (
    <div className="admin-dashboard">
      <Sidebar />

      <div className="admin-main">
        <Topbar />

        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">MANAJEMEN INFORMASI</span>
              <h2>Kelola Pengumuman</h2>
              <p>
                Kelola informasi, berita, dan pengumuman Koperasi Nira Kamukten.
              </p>
            </div>

            <Link href="/" target="_blank" className="admin-view-site">
              <Eye size={16} />
              Lihat Website
            </Link>
          </section>

          <section className="announcement-stat-grid">
            <article className="announcement-stat-card">
              <span>Total Pengumuman</span>
              <strong>{announcements.length}</strong>
              <small>Seluruh data pengumuman</small>
            </article>

            <article className="announcement-stat-card">
              <span>Published</span>
              <strong>{publishedCount}</strong>
              <small>Pengumuman yang diterbitkan</small>
            </article>

            <article className="announcement-stat-card">
              <span>Draft</span>
              <strong>{draftCount}</strong>
              <small>Data draft yang tersimpan</small>
            </article>
          </section>

          <section className="admin-panel announcement-list-panel">
            <div className="announcement-list-heading">
              <div>
                <span className="admin-panel__eyebrow">DATABASE INFORMASI</span>
                <h2>Daftar Pengumuman</h2>
                <p>Data pengumuman yang tersimpan di Supabase.</p>
              </div>

              <div className="announcement-heading-actions">
                <button
                  type="button"
                  className="announcement-refresh-button"
                  onClick={fetchAnnouncements}
                  disabled={loading}
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>

                <Link
                  href="/admin/announcements/new"
                  className="announcement-add-button"
                >
                  <Plus size={15} />
                  Tambah Pengumuman
                </Link>
              </div>
            </div>

            <div className="announcement-toolbar">
              <input
                type="search"
                placeholder="Cari judul atau slug pengumuman..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {loading ? (
              <div className="announcement-message">
                Memuat data pengumuman...
              </div>
            ) : error ? (
              <div className="announcement-message announcement-error">
                <strong>Gagal mengambil data pengumuman.</strong>
                <p>{error}</p>
                <button type="button" onClick={fetchAnnouncements}>
                  Coba Lagi
                </button>
              </div>
            ) : filteredAnnouncements.length === 0 ? (
              <div className="announcement-message">
                <Newspaper size={32} />
                <strong>
                  {announcements.length === 0
                    ? "Belum ada pengumuman"
                    : "Pengumuman tidak ditemukan"}
                </strong>
                <p>
                  {announcements.length === 0
                    ? "Pengumuman yang ditambahkan akan ditampilkan di sini."
                    : "Coba gunakan kata kunci pencarian yang berbeda."}
                </p>
              </div>
            ) : (
              <div className="announcement-table-wrap">
                <table className="announcement-table">
                  <thead>
                    <tr>
                      <th>Pengumuman</th>
                      <th>Slug</th>
                      <th>Status</th>
                      <th>Tanggal</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAnnouncements.map((announcement) => (
                      <tr key={announcement.id}>
                        <td>
                          <div className="announcement-table-name">
                            {announcement.image_url ? (
                              <img
                                src={announcement.image_url}
                                alt={announcement.title}
                              />
                            ) : (
                              <span className="announcement-image-placeholder">
                                <ImageIcon size={20} />
                              </span>
                            )}

                            <div>
                              <strong>{announcement.title}</strong>
                              <small>
                                {announcement.excerpt || "Tanpa ringkasan"}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>{announcement.slug}</td>

                        <td>
                          <span
                            className={`announcement-status status-${announcement.status}`}
                          >
                            {announcement.status}
                          </span>
                        </td>

                        <td>
                          <span className="announcement-date">
                            <CalendarDays size={14} />
                            {new Date(
                              announcement.published_at ||
                                announcement.created_at,
                            ).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </td>

                        <td>
                          <div className="announcement-action-buttons">
                            <Link
                              href={`/admin/announcements/${announcement.id}/edit`}
                              className="announcement-edit-button"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="announcement-delete-button"
                              onClick={() =>
                                handleDeleteAnnouncement(announcement)
                              }
                              disabled={deletingId === announcement.id}
                            >
                              <Trash2 size={13} />
                              {deletingId === announcement.id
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
            <span>Admin CMS · Manajemen Pengumuman</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
