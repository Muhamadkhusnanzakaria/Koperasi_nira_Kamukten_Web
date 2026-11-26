
"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductEditForm from "./ProductEditForm";
import "../../products.css";
import "../../../admin.css";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link href="/admin/dashboard" className="admin-brand">
          <span className="admin-brand__mark">✕</span>
          <span className="admin-brand__text">
            <strong>KOPERASI<br />NIRA KAMUKTEN</strong>
            <small>ADMIN PANEL</small>
          </span>
        </Link>

        <div className="admin-sidebar__label">MENU UTAMA</div>
        <nav className="admin-nav">
          <Link href="/admin/dashboard" className="admin-nav__item">
            Dashboard
          </Link>
          <Link href="/admin/products" className="admin-nav__item is-active">
            Produk
          </Link>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__title">
            <span>ADMINISTRATOR / MANAJEMEN KONTEN</span>
            <h1>Edit Produk</h1>
          </div>
        </header>

        <main className="admin-content">
          <div className="admin-welcome">
            <div>
              <span className="admin-welcome__date">MANAJEMEN KATALOG</span>
              <h2>Edit Produk</h2>
              <p>Perbarui informasi produk Koperasi Nira Kamukten.</p>
            </div>
          </div>

          <ProductEditForm productId={params.id} />

          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Edit Produk</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
