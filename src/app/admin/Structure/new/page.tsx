import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Users,
  Newspaper,
  Mail,
  Image as ImageIcon,
  Settings,
  ChevronDown,
  Search,
  Bell,
} from "lucide-react";

import LogoutButton from "@/components/admin/LogoutButton";
import StructureForm from "./structureForm";
import "../../admin.css";
import "../structure.css";
import "./structureForm.css";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Produk", href: "/admin/products", icon: Package },
  {
    label: "Struktur Kepengurusan",
    href: "/admin/Structure",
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

export default function NewStructurePage() {
  return (
    <div className="admin-dashboard">
      <Sidebar />

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__title">
            <span>ADMINISTRATOR / MANAJEMEN KONTEN</span>
            <h1>Tambah Pengurus</h1>
          </div>

          <div className="admin-topbar__actions">
            <label className="admin-search">
              <Search size={17} />
              <input
                aria-label="Cari"
                placeholder="Cari menu atau konten..."
              />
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

        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">
                MANAJEMEN KEPENGURUSAN
              </span>
              <h2>Tambah Anggota Pengurus</h2>
              <p>
                Tambahkan informasi pengurus koperasi yang akan ditampilkan
                pada halaman Tentang Kami.
              </p>
            </div>
          </section>

          <StructureForm />

          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Struktur Kepengurusan</span>
          </footer>
        </main>
      </div>
    </div>
  );
}