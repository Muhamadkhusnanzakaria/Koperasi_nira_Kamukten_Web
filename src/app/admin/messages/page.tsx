"use client";

import { useCallback, useEffect, useState } from "react";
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
  RefreshCw,
  Trash2,
  Check,
  X,
  MailOpen,
  Inbox,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
import "./messages.css";

type Message = {
  id: string;
  sender_name: string;
  sender_email: string;
  sender_phone: string | null;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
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
  { label: "Pesan Masuk", href: "/admin/messages", icon: Mail, active: true },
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
        <span>ADMINISTRATOR / MANAJEMEN KOMUNIKASI</span>
        <h1>Pesan Masuk</h1>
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
        setMessages([]);
      } else {
        setMessages((data ?? []) as Message[]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil pesan masuk.",
      );
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("contact_messages")
          .select("*")
          .order("created_at", { ascending: false });

        if (!isMounted) return;

        if (error) {
          setError(error.message);
          setMessages([]);
        } else {
          setMessages((data ?? []) as Message[]);
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error ? err.message : "Gagal mengambil pesan masuk.",
        );
        setMessages([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadMessages();

    return () => {
      isMounted = false;
    };
  }, []);

  const unreadCount = messages.filter(
    (message) => message.status === "unread",
  ).length;

  const readCount = messages.filter(
    (message) => message.status === "read",
  ).length;

  const filteredMessages = messages.filter((message) => {
    const keyword = search.toLowerCase();

    const matchesSearch = [
      message.sender_name,
      message.sender_email,
      message.subject || "",
      message.message,
    ].some((value) => value.toLowerCase().includes(keyword));

    const matchesStatus =
      statusFilter === "all" || message.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  async function handleStatusChange(message: Message, status: string) {
    setProcessingId(message.id);
    setError("");

    const supabase = createClient();

    const { error } = await supabase
      .from("contact_messages")
      .update({ status })
      .eq("id", message.id);

    if (error) {
      setError(`Gagal memperbarui status: ${error.message}`);
    } else {
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, status } : item,
        ),
      );

      if (selectedMessage?.id === message.id) {
        setSelectedMessage({ ...message, status });
      }
    }

    setProcessingId(null);
  }

  async function handleDelete(message: Message) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus pesan dari ${message.sender_name}?\n\nPesan yang dihapus tidak dapat dikembalikan.`,
    );

    if (!confirmed) return;

    setProcessingId(message.id);
    setError("");

    const supabase = createClient();

    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", message.id);

    if (error) {
      setError(`Gagal menghapus pesan: ${error.message}`);
    } else {
      setMessages((current) =>
        current.filter((item) => item.id !== message.id),
      );

      if (selectedMessage?.id === message.id) {
        setSelectedMessage(null);
      }
    }

    setProcessingId(null);
  }

  async function handleOpenMessage(message: Message) {
    setSelectedMessage(message);

    if (message.status === "unread") {
      await handleStatusChange(message, "read");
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
              <span className="admin-welcome__date">MANAJEMEN KOMUNIKASI</span>
              <h2>Pesan Masuk</h2>
              <p>
                Kelola pesan dan pertanyaan yang dikirimkan pengunjung website.
              </p>
            </div>
          </section>

          <section className="message-stat-grid">
            <article className="message-stat-card">
              <span>Total Pesan</span>
              <strong>{messages.length}</strong>
              <small>Seluruh pesan masuk</small>
            </article>

            <article className="message-stat-card">
              <span>Belum Dibaca</span>
              <strong>{unreadCount}</strong>
              <small>Pesan yang perlu diperiksa</small>
            </article>

            <article className="message-stat-card">
              <span>Sudah Dibaca</span>
              <strong>{readCount}</strong>
              <small>Pesan yang sudah diperiksa</small>
            </article>
          </section>

          <section className="admin-panel message-list-panel">
            <div className="message-list-heading">
              <div>
                <span className="admin-panel__eyebrow">DATABASE PESAN</span>
                <h2>Daftar Pesan Masuk</h2>
                <p>Pesan yang tersimpan di Supabase.</p>
              </div>

              <button
                type="button"
                className="message-refresh-button"
                onClick={fetchMessages}
                disabled={loading}
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            <div className="message-toolbar">
              <input
                type="search"
                placeholder="Cari nama, email, subjek, atau isi pesan..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">Semua Pesan</option>
                <option value="unread">Belum Dibaca</option>
                <option value="read">Sudah Dibaca</option>
              </select>
            </div>

            {error && (
              <div className="message-error">
                <strong>Terjadi kesalahan</strong>
                <p>{error}</p>
              </div>
            )}

            {loading ? (
              <div className="message-empty">Memuat pesan masuk...</div>
            ) : filteredMessages.length === 0 ? (
              <div className="message-empty">
                <Inbox size={34} />
                <strong>
                  {messages.length === 0
                    ? "Belum ada pesan masuk"
                    : "Pesan tidak ditemukan"}
                </strong>
                <p>
                  {messages.length === 0
                    ? "Pesan dari formulir kontak website akan muncul di sini."
                    : "Coba gunakan kata kunci atau filter yang berbeda."}
                </p>
              </div>
            ) : (
              <div className="message-table-wrap">
                <table className="message-table">
                  <thead>
                    <tr>
                      <th>Pengirim</th>
                      <th>Subjek</th>
                      <th>Tanggal</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMessages.map((message) => (
                      <tr
                        key={message.id}
                        className={
                          message.status === "unread"
                            ? "message-row-unread"
                            : ""
                        }
                      >
                        <td>
                          <div className="message-sender">
                            <strong>{message.sender_name}</strong>
                            <small>{message.sender_email}</small>
                          </div>
                        </td>

                        <td className="message-subject">
                          {message.subject || "Tanpa subjek"}
                        </td>

                        <td>{formatDate(message.created_at)}</td>

                        <td>
                          <span
                            className={`message-status status-${message.status}`}
                          >
                            {message.status === "unread"
                              ? "Belum Dibaca"
                              : "Sudah Dibaca"}
                          </span>
                        </td>

                        <td>
                          <div className="message-actions">
                            <button
                              type="button"
                              className="message-view-button"
                              onClick={() => handleOpenMessage(message)}
                              disabled={processingId === message.id}
                              title="Lihat pesan"
                            >
                              <Eye size={14} />
                              Lihat
                            </button>

                            <button
                              type="button"
                              className="message-delete-button"
                              onClick={() => handleDelete(message)}
                              disabled={processingId === message.id}
                              title="Hapus pesan"
                            >
                              <Trash2 size={14} />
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
            <span>Admin CMS · Manajemen Pesan</span>
          </footer>
        </main>
      </div>

      {selectedMessage && (
        <div
          className="message-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedMessage(null);
            }
          }}
        >
          <section
            className="message-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-modal-title"
          >
            <div className="message-modal-heading">
              <div>
                <span className="admin-panel__eyebrow">DETAIL PESAN</span>
                <h2 id="message-modal-title">
                  {selectedMessage.subject || "Tanpa Subjek"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Tutup detail pesan"
                className="message-modal-close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="message-modal-meta">
              <div>
                <small>Nama Pengirim</small>
                <strong>{selectedMessage.sender_name}</strong>
              </div>

              <div>
                <small>Email</small>
                <strong>{selectedMessage.sender_email}</strong>
              </div>

              <div>
                <small>Nomor Telepon</small>
                <strong>
                  {selectedMessage.sender_phone || "Tidak tersedia"}
                </strong>
              </div>

              <div>
                <small>Tanggal Pesan</small>
                <strong>{formatDate(selectedMessage.created_at)}</strong>
              </div>
            </div>

            <div className="message-modal-content">
              <span>ISI PESAN</span>
              <p>{selectedMessage.message}</p>
            </div>

            <div className="message-modal-actions">
              <button
                type="button"
                className="message-toggle-button"
                disabled={processingId === selectedMessage.id}
                onClick={() =>
                  handleStatusChange(
                    selectedMessage,
                    selectedMessage.status === "unread" ? "read" : "unread",
                  )
                }
              >
                {selectedMessage.status === "unread" ? (
                  <>
                    <MailOpen size={15} /> Tandai Sudah Dibaca
                  </>
                ) : (
                  <>
                    <Check size={15} /> Tandai Belum Dibaca
                  </>
                )}
              </button>

              <a
                href={`mailto:${selectedMessage.sender_email}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.subject || "Pesan dari website"}`,
                )}`}
                className="message-reply-button"
              >
                <Mail size={15} /> Balas Email
              </a>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
