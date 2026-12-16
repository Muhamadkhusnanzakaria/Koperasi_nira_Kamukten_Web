"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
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
  Users,
  UserRound,
  UserCheck,
  UserMinus,
} from "lucide-react";

import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";

import "../admin.css";
import "./structure.css";

type BoardMember = {
  id: string;
  name: string;
  position: string;
  photo_url: string | null;
  period: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Produk", href: "/admin/products", icon: Package },
  {
    label: "Struktur Kepengurusan",
    href: "/admin/structure",
    icon: Users,
    active: true,
  },
  { label: "Pengumuman", href: "/admin/announcements", icon: Newspaper },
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
        <h1>Struktur Kepengurusan</h1>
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

export default function AdminStructurePage() {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchMembers() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("board_members")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;

      setMembers((data ?? []) as BoardMember[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data pengurus.",
      );
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteMember(member: BoardMember) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus pengurus "${member.name}"? Tindakan ini tidak dapat dibatalkan.`,
    );

    if (!confirmed) return;

    setDeletingId(member.id);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("board_members")
        .delete()
        .eq("id", member.id);

      if (error) throw error;

      await fetchMembers();
    } catch (err) {
      setError(
        `Gagal menghapus pengurus: ${
          err instanceof Error ? err.message : "Terjadi kesalahan."
        }`,
      );
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadMembers() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("board_members")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });

        if (!isMounted) return;

        if (error) throw error;

        setMembers((data ?? []) as BoardMember[]);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error ? err.message : "Gagal mengambil data pengurus.",
        );
        setMembers([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadMembers();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredMembers = members.filter((member) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      member.name.toLowerCase().includes(keyword) ||
      member.position.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && member.is_active) ||
      (statusFilter === "inactive" && !member.is_active);

    return matchesSearch && matchesStatus;
  });

  const activeCount = members.filter((member) => member.is_active).length;
  const inactiveCount = members.filter((member) => !member.is_active).length;

  return (
    <div className="admin-dashboard">
      <Sidebar />

      <div className="admin-main">
        <Topbar />

        <main className="admin-content structure-page">
          <section className="structure-welcome">
            <div>
              <span className="structure-eyebrow">MANAJEMEN ORGANISASI</span>
              <h2>Kelola Struktur Kepengurusan</h2>
              <p>
                Kelola nama, jabatan, foto, dan periode kepengurusan Koperasi
                Nira Kamukten.
              </p>
            </div>

            <Link
              href="/"
              target="_blank"
              className="structure-button structure-button--outline"
            >
              <Eye size={16} />
              Lihat Website
            </Link>
          </section>

          <section className="structure-stats">
            <article className="structure-stat-card">
              <div className="structure-stat-icon">
                <Users size={22} />
              </div>
              <div className="structure-stat-info">
                <span>Total Pengurus</span>
                <strong>{members.length}</strong>
              </div>
            </article>

            <article className="structure-stat-card">
              <div className="structure-stat-icon structure-stat-icon--active">
                <UserCheck size={22} />
              </div>
              <div className="structure-stat-info">
                <span>Pengurus Aktif</span>
                <strong>{activeCount}</strong>
              </div>
            </article>

            <article className="structure-stat-card">
              <div className="structure-stat-icon structure-stat-icon--inactive">
                <UserMinus size={22} />
              </div>
              <div className="structure-stat-info">
                <span>Pengurus Nonaktif</span>
                <strong>{inactiveCount}</strong>
              </div>
            </article>
          </section>

          <section className="structure-panel">
            <div className="structure-panel-header">
              <div className="structure-panel-title">
                <span>DATABASE ORGANISASI</span>
                <h3>Daftar Pengurus</h3>
                <p>Data pengurus yang tersimpan di Supabase.</p>
              </div>

              <div className="structure-actions">
                <button
                  type="button"
                  className="structure-button structure-button--outline"
                  onClick={fetchMembers}
                  disabled={loading}
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>

                <Link href="/admin/Structure/new" className="structure-button">
                  <Plus size={16} />
                  Tambah Pengurus
                </Link>
              </div>
            </div>

            <div className="structure-toolbar">
              <label className="structure-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Cari nama atau jabatan pengurus..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>

              <select
                className="structure-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>

            {loading ? (
              <div className="structure-feedback">
                <RefreshCw size={25} />
                <strong>Memuat data pengurus...</strong>
                <p>Mohon tunggu sebentar.</p>
              </div>
            ) : error ? (
              <div className="structure-feedback structure-feedback--error">
                <Users size={30} />
                <strong>Gagal mengambil data pengurus.</strong>
                <p>{error}</p>
                <button type="button" onClick={fetchMembers}>
                  Coba Lagi
                </button>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="structure-feedback">
                <Users size={32} />
                <strong>
                  {members.length === 0
                    ? "Belum ada data pengurus"
                    : "Pengurus tidak ditemukan"}
                </strong>
                <p>
                  {members.length === 0
                    ? "Tambahkan data pengurus untuk mulai mengelola struktur organisasi."
                    : "Coba gunakan kata kunci atau filter yang berbeda."}
                </p>
              </div>
            ) : (
              <div className="structure-table-wrap">
                <table className="structure-table">
                  <thead>
                    <tr>
                      <th>Pengurus</th>
                      <th>Periode</th>
                      <th>Status</th>
                      <th>Urutan</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr key={member.id}>
                        <td>
                          <div className="structure-member">
                            <div className="structure-member-photo">
                              {member.photo_url ? (
                                <img src={member.photo_url} alt={member.name} />
                              ) : (
                                <Users size={20} />
                              )}
                            </div>

                            <div className="structure-member-info">
                              <strong>{member.name}</strong>
                              <small>{member.position}</small>
                            </div>
                          </div>
                        </td>

                        <td>{member.period || "—"}</td>

                        <td>
                          <span
                            className={`structure-status ${
                              member.is_active
                                ? "structure-status--active"
                                : "structure-status--inactive"
                            }`}
                          >
                            {member.is_active ? "Aktif" : "Nonaktif"}
                          </span>
                        </td>

                        <td>{member.sort_order}</td>

                        <td>
                          <div className="structure-actions">
                            <Link
                              href={`/admin/Structure/${member.id}/edit`}
                              className="structure-action"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="structure-action structure-action--delete"
                              onClick={() => handleDeleteMember(member)}
                              disabled={deletingId === member.id}
                            >
                              <Trash2 size={13} />
                              {deletingId === member.id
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
            <span>Admin CMS · Struktur Kepengurusan</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
