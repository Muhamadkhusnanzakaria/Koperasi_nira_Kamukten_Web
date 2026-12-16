import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Box,
  CalendarDays,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  MessageSquareText,
  Package,
  Users,
  Plus,
  Search,
  Settings,
  TrendingUp,
  Eye,
  Newspaper,
} from "lucide-react";
import "../admin.css";
import "../products/products.css";
import LogoutButton from "@/components/admin/LogoutButton";

const stats = [
  {
    label: "Total Produk",
    value: "3",
    detail: "Produk dalam katalog",
    icon: Package,
    tone: "green",
    change: "Data katalog",
  },
  {
    label: "Pengumuman",
    value: "—",
    detail: "Artikel yang diterbitkan",
    icon: Newspaper,
    tone: "cream",
    change: "Belum terhubung",
  },
  {
    label: "Pesan Masuk",
    value: "—",
    detail: "Pesan dari pengunjung",
    icon: Mail,
    tone: "yellow",
    change: "Menunggu integrasi",
  },
  {
    label: "Kunjungan Website",
    value: "—",
    detail: "Statistik pengunjung",
    icon: TrendingUp,
    tone: "blue",
    change: "Belum terhubung",
  },
];

const quickActions = [
  {
    title: "Tambah Produk",
    description: "Kelola katalog produk",
    icon: Package,
    href: "/admin/products",
    tone: "green",
  },
  {
    title: "Tulis Pengumuman",
    description: "Buat berita atau artikel",
    icon: FileText,
    href: "/admin/announcements",
    tone: "yellow",
  },
  {
    title: "Kelola Galeri",
    description: "Foto kegiatan koperasi",
    icon: ImageIcon,
    href: "/admin/pages",
    tone: "cream",
  },
  {
    title: "Pengaturan Website",
    description: "Informasi koperasi",
    icon: Settings,
    href: "/admin/settings",
    tone: "blue",
  },
];

const recentTasks = [
  {
    title: "Lengkapi informasi Mukten Coconut Sugar",
    type: "Produk",
    status: "Perlu dilengkapi",
    tone: "pending",
    date: "Konten",
  },
  {
    title: "Tambahkan spesifikasi Mukten Coconut Syrup",
    type: "Produk",
    status: "Draft data",
    tone: "draft",
    date: "Konten",
  },
  {
    title: "Siapkan artikel pengumuman pertama",
    type: "Pengumuman",
    status: "Belum dibuat",
    tone: "draft",
    date: "Konten",
  },
];

const navItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    active: true,
  },
  { label: "Produk", href: "/admin/products", icon: Package, badge: "3" },
  {
    label: "Struktur Kepengurusan",
    href: "/admin/Structure",
    icon: Users,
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
        {navItems.map(({ label, href, icon: Icon, active, badge }) => (
          <Link
            key={label}
            href={href}
            className={`admin-nav__item${active ? " is-active" : ""}`}
          >
            <Icon size={19} strokeWidth={1.9} />
            <span>{label}</span>
            {badge && <small>{badge}</small>}
          </Link>
        ))}
      </nav>

      <div className="admin-sidebar__bottom">
        <a
          href="https://wa.me/6281945950175?text=Halo%2C%20saya%20membutuhkan%20bantuan%20terkait%20sistem."
          target="_blank"
          rel="noopener noreferrer"
          className="admin-sidebar__help"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <span className="admin-help-icon">?</span>
          <div>
            <strong>Butuh bantuan?</strong>
            <small>Hubungi pengelola sistem</small>
          </div>
        </a>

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
        <span>ADMINISTRATOR / DASHBOARD</span>
        <h1>Dashboard</h1>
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

function VisitorChart() {
  const bars = [32, 46, 40, 58, 51, 67, 56, 73, 61, 82, 69, 91];
  return (
    <section className="admin-panel admin-visitor">
      <div className="admin-panel__heading">
        <div>
          <span className="admin-panel__eyebrow">ANALITIK WEBSITE</span>
          <h2>Ringkasan Kunjungan</h2>
          <p>Statistik akan tampil setelah analitik website diintegrasikan.</p>
        </div>
        <button className="admin-select">
          30 hari terakhir <ChevronDown size={14} />
        </button>
      </div>
      <div className="admin-chart-placeholder">
        <div className="admin-chart-y">
          <span>100</span>
          <span>75</span>
          <span>50</span>
          <span>25</span>
          <span>0</span>
        </div>
        <div className="admin-chart-area">
          <div className="admin-chart-grid">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="admin-chart-bars">
            {bars.map((height, i) => (
              <span key={i} style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>
      </div>
      <div className="admin-chart-labels">
        <span>Awal periode</span>
        <span>Periode berjalan</span>
        <span>Akhir periode</span>
      </div>
      <div className="admin-chart-footnote">
        <span className="admin-chart-dot" /> Grafik contoh — menunggu integrasi
        data kunjungan
      </div>
    </section>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="admin-dashboard">
      <Sidebar />
      <div className="admin-main">
        <Topbar />
        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">
                PANEL PENGELOLAAN WEBSITE
              </span>
              <h2>
                Selamat datang, Admin <span>👋</span>
              </h2>
              <p>
                Kelola informasi dan konten website Koperasi Nira Kamukten dari
                satu tempat.
              </p>
            </div>
            <Link href="/" target="_blank" className="admin-view-site">
              <Eye size={16} /> Lihat Website <ArrowRight size={15} />
            </Link>
          </section>

          <section className="admin-stat-grid" aria-label="Ringkasan">
            {stats.map(({ label, value, detail, icon: Icon, tone, change }) => (
              <article className="admin-stat-card" key={label}>
                <div className={`admin-stat-icon is-${tone}`}>
                  <Icon size={23} />
                </div>
                <div className="admin-stat-card__body">
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <small>{detail}</small>
                </div>
                <div className="admin-stat-card__foot">{change}</div>
              </article>
            ))}
          </section>

          <section className="admin-middle-grid">
            <VisitorChart />
            <section className="admin-panel admin-quick">
              <div className="admin-panel__heading">
                <div>
                  <span className="admin-panel__eyebrow">AKSES CEPAT</span>
                  <h2>Kelola Website</h2>
                  <p>Pilih pekerjaan yang ingin dilakukan.</p>
                </div>
              </div>
              <div className="admin-quick-grid">
                {quickActions.map(
                  ({ title, description, icon: Icon, href, tone }) => (
                    <Link href={href} className="admin-quick-card" key={title}>
                      <span className={`admin-quick-card__icon is-${tone}`}>
                        <Icon size={21} />
                      </span>
                      <strong>{title}</strong>
                      <small>{description}</small>
                      <ArrowRight
                        className="admin-quick-card__arrow"
                        size={15}
                      />
                    </Link>
                  ),
                )}
              </div>
            </section>
          </section>

          <section className="admin-bottom-grid">
            <section className="admin-panel admin-tasks">
              <div className="admin-panel__heading admin-panel__heading--row">
                <div>
                  <span className="admin-panel__eyebrow">
                    PENGELOLAAN KONTEN
                  </span>
                  <h2>Konten yang Perlu Dilengkapi</h2>
                </div>
                <Link href="/admin/products">
                  Kelola konten <ArrowRight size={14} />
                </Link>
              </div>
              <div className="admin-task-list">
                {recentTasks.map((task) => (
                  <div className="admin-task" key={task.title}>
                    <div className="admin-task__icon">
                      <FileText size={18} />
                    </div>
                    <div className="admin-task__body">
                      <strong>{task.title}</strong>
                      <small>
                        {task.type} · {task.date}
                      </small>
                    </div>
                    <span className={`admin-status is-${task.tone}`}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <section className="admin-panel admin-inbox">
              <div className="admin-panel__heading">
                <div>
                  <span className="admin-panel__eyebrow">KOMUNIKASI</span>
                  <h2>Pesan Masuk</h2>
                  <p>Pesan pengunjung website.</p>
                </div>
              </div>
              <div className="admin-inbox-empty">
                <span>
                  <MessageSquareText size={25} />
                </span>
                <strong>Belum ada data pesan</strong>
                <p>
                  Pesan dari formulir kontak akan muncul di sini setelah fitur
                  pengiriman diaktifkan.
                </p>
                <Link href="/admin/messages">
                  Buka pesan masuk <ArrowRight size={14} />
                </Link>
              </div>
            </section>
          </section>
          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Versi awal</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
