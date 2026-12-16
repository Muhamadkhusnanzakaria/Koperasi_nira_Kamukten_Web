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
  Eye,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
import "./products.css";

type Product = {
  id: string;
  name: string;
  subtitle: string | null;
  slug: string;
  description: string | null;
  image_url: string | null;
  specifications: Record<string, unknown>;
  status: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Produk", href: "/admin/products", icon: Package, active: true },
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
        <h1>Produk</h1>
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

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchProducts() {
    const supabase = createClient();

    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
        setProducts([]);
      } else {
        setProducts((data ?? []) as Product[]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data produk.",
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  function getProductStoragePath(imageUrl: string | null) {
    if (!imageUrl) return null;

    const marker = "/storage/v1/object/public/website-media/";
    const markerIndex = imageUrl.indexOf(marker);

    if (markerIndex === -1) return null;

    return decodeURIComponent(imageUrl.slice(markerIndex + marker.length));
  }

  async function handleDeleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus produk "${product.name}"?\n\nData produk dan foto terkait akan dihapus. Tindakan ini tidak dapat dibatalkan.`,
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setError("");

    const supabase = createClient();

    // Hapus data produk terlebih dahulu.
    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (deleteError) {
      setError(`Gagal menghapus produk: ${deleteError.message}`);
      setDeletingId(null);
      return;
    }

    // Hapus foto hanya jika data produk berhasil dihapus.
    const storagePath = getProductStoragePath(product.image_url);

    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from("website-media")
        .remove([storagePath]);

      if (storageError) {
        alert(
          `Produk berhasil dihapus, tetapi foto gagal dihapus dari storage: ${storageError.message}`,
        );
      }
    }

    await fetchProducts();
    setDeletingId(null);
  }

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      const supabase = createClient();

      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });

        if (!isMounted) return;

        if (error) {
          setError(error.message);
          setProducts([]);
        } else {
          setProducts((data ?? []) as Product[]);
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil data produk.",
        );
        setProducts([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.slug.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const publishedCount = products.filter(
    (product) => product.status === "published",
  ).length;

  const draftCount = products.filter(
    (product) => product.status === "draft",
  ).length;

  return (
    <div className="admin-dashboard">
      <Sidebar />

      <div className="admin-main">
        <Topbar />

        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">MANAJEMEN KATALOG</span>
              <h2>Kelola Produk</h2>
              <p>Kelola informasi dan katalog produk Koperasi Nira Kamukten.</p>
            </div>

            <Link href="/" target="_blank" className="admin-view-site">
              <Eye size={16} />
              Lihat Website
            </Link>
          </section>

          <section className="product-stat-grid">
            <article className="product-stat-card">
              <span>Total Produk</span>
              <strong>{products.length}</strong>
              <small>Produk dalam database</small>
            </article>

            <article className="product-stat-card">
              <span>Published</span>
              <strong>{publishedCount}</strong>
              <small>Produk ditampilkan di website</small>
            </article>

            <article className="product-stat-card">
              <span>Draft</span>
              <strong>{draftCount}</strong>
              <small>Produk belum diterbitkan</small>
            </article>
          </section>

          <section className="admin-panel product-list-panel">
            <div className="product-list-heading">
              <div>
                <span className="admin-panel__eyebrow">DATABASE KATALOG</span>
                <h2>Daftar Produk</h2>
                <p>Data produk yang tersimpan di Supabase.</p>
              </div>

              <div className="product-heading-actions">
                <button
                  type="button"
                  className="product-refresh-button"
                  onClick={fetchProducts}
                  disabled={loading}
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>

                <Link href="/admin/products/new" className="product-add-button">
                  <Plus size={15} />
                  Tambah Produk
                </Link>
              </div>
            </div>

            <div className="product-toolbar">
              <input
                type="search"
                placeholder="Cari nama atau slug produk..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {loading ? (
              <div className="product-message">Memuat data produk...</div>
            ) : error ? (
              <div className="product-message product-error">
                <strong>Gagal mengambil data produk.</strong>
                <p>{error}</p>
                <button type="button" onClick={fetchProducts}>
                  Coba Lagi
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="product-message">
                <Package size={32} />
                <strong>
                  {products.length === 0
                    ? "Belum ada produk"
                    : "Produk tidak ditemukan"}
                </strong>
                <p>
                  {products.length === 0
                    ? "Data produk dari Supabase akan ditampilkan di sini."
                    : "Coba gunakan kata kunci atau filter status yang berbeda."}
                </p>
              </div>
            ) : (
              <div className="product-table-wrap">
                <table className="product-table">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th>Slug</th>
                      <th>Status</th>
                      <th>Urutan</th>
                      <th>Diperbarui</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="product-table-name">
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} />
                            ) : (
                              <span className="product-image-placeholder">
                                <Package size={20} />
                              </span>
                            )}

                            <div>
                              <strong>{product.name}</strong>
                              <small>{product.subtitle || "—"}</small>
                            </div>
                          </div>
                        </td>

                        <td>{product.slug}</td>

                        <td>
                          <span
                            className={`product-status status-${product.status}`}
                          >
                            {product.status}
                          </span>
                        </td>

                        <td>{product.sort_order}</td>

                        <td>
                          {new Date(product.updated_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </td>
                        <td>
                          <div className="product-action-buttons">
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="product-edit-button"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="product-delete-button"
                              onClick={() => handleDeleteProduct(product)}
                              disabled={deletingId === product.id}
                            >
                              <Trash2 size={13} />
                              {deletingId === product.id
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
            <span>Admin CMS · Manajemen Produk</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
