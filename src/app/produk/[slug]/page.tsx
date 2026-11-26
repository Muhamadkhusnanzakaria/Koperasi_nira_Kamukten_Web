import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  Leaf,
  MessageCircle,
  Package,
  Sprout,
  UsersRound,
} from "lucide-react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import TranslatedContent from "@/components/TranslatedContent";
import "./product-detail.css";
import { Suspense } from "react";

type Product = {
  id: string;
  name: string;
  subtitle: string | null;
  slug: string;
  description: string | null;
  image_url: string | null;
  specifications: Record<string, unknown> | null;
  status: string;
  sort_order: number;
};

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="product-detail-loading">Memuat informasi produk...</div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail produk:", error.message);
    throw new Error("Gagal memuat informasi produk.");
  }

  if (!product) {
    notFound();
  }

  const { data: relatedProducts, error: relatedError } = await supabase
    .from("products")
    .select("id, name, subtitle, slug, image_url")
    .eq("status", "published")
    .neq("id", product.id)
    .order("sort_order", { ascending: true })
    .limit(3);

  if (relatedError) {
    console.error("Gagal mengambil produk lainnya:", relatedError.message);
  }

  const specifications = Object.entries(
    (product.specifications ?? {}) as Record<string, unknown>,
  ).filter(([, value]) => value !== null && value !== "");

  const intro =
    product.description ||
    `Kenali ${product.name}, salah satu produk Koperasi Nira Kamukten. Informasi lebih lanjut mengenai karakteristik dan spesifikasi produk akan dilengkapi berdasarkan data resmi koperasi.`;

  return (
    <TranslatedContent>
    <main className="product-detail-page">
      <div className="product-detail-shell">
        <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span>›</span>
          <Link href="/produk">Produk</Link>
          <span>›</span>
          <strong>{product.name}</strong>
        </nav>

        <section className="product-detail-hero">
          <div className="product-detail-hero__image">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="product-detail-product-image"
              />
            ) : (
              <div className="product-detail-image-placeholder">
                <Package size={48} />
                <span>Foto produk belum tersedia</span>
              </div>
            )}

            <span className="product-detail-image-note">Produk Mukten</span>
          </div>

          <div className="product-detail-hero__copy">
            <span className="product-detail-kicker">
              <i /> {product.subtitle || "Produk Mukten"}
            </span>

            <h1>{product.name}</h1>

            <p className="product-detail-lead">
              {product.description ||
                "Informasi produk Koperasi Nira Kamukten."}
            </p>

            <p className="product-detail-intro">{intro}</p>

            <div className="product-detail-actions">
              <Link href="/kontak" className="product-detail-button">
                <MessageCircle size={17} />
                Tanyakan Produk
                <ArrowRight size={16} />
              </Link>

              <Link href="/produk" className="product-detail-back">
                <ArrowLeft size={15} />
                Kembali ke katalog
              </Link>
            </div>
          </div>
        </section>

        <section
          className="product-detail-highlights"
          aria-label="Informasi produk"
        >
          <div>
            <Leaf size={23} />
            <span>
              <strong>Produk Olahan Nira</strong>
              <small>Bagian dari produk Koperasi Nira Kamukten</small>
            </span>
          </div>

          <div>
            <UsersRound size={23} />
            <span>
              <strong>Dikembangkan Bersama Petani</strong>
              <small>Mendukung pengembangan usaha petani anggota</small>
            </span>
          </div>

          <div>
            <BadgeCheck size={23} />
            <span>
              <strong>Informasi Produk</strong>
              <small>Spesifikasi berdasarkan data yang tersedia</small>
            </span>
          </div>
        </section>

        <section className="product-detail-about">
          <div className="product-detail-section-label">
            <i /> TENTANG PRODUK
          </div>

          <div className="product-detail-about__grid">
            <div>
              <h2>Mengenal {product.name}</h2>
              <p>{intro}</p>
            </div>

            <div className="product-detail-note">
              <Sprout size={27} />
              <strong>Produk Koperasi Nira Kamukten</strong>
              <p>
                Informasi produk disajikan berdasarkan data yang telah
                dimasukkan oleh pengelola koperasi.
              </p>
            </div>
          </div>
        </section>

        <section className="product-detail-specs">
          <div className="product-detail-section-heading">
            <div className="product-detail-section-label">
              <i /> INFORMASI PRODUK
            </div>

            <h2>Spesifikasi Produk</h2>

            <p>Informasi spesifikasi produk yang tersedia dalam katalog.</p>
          </div>

          <div className="product-detail-spec-grid">
            <div className="product-detail-spec">
              <span>Jenis produk</span>
              <strong>{product.subtitle || "Belum tersedia"}</strong>
            </div>

            {specifications.length > 0 ? (
              specifications.map(([label, value]) => (
                <div className="product-detail-spec" key={label}>
                  <span>{label}</span>
                  <strong>
                    {typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value)}
                  </strong>
                </div>
              ))
            ) : (
              <div className="product-detail-spec">
                <span>Informasi lainnya</span>
                <strong>Belum tersedia</strong>
              </div>
            )}
          </div>
        </section>

        <section className="product-detail-process">
          <div className="product-detail-process__icon">
            <ClipboardList size={34} />
          </div>

          <div>
            <div className="product-detail-section-label">
              <i /> PROSES PRODUKSI
            </div>

            <h2>Dari Nira Menjadi Produk</h2>

            <p>
              Koperasi Nira Kamukten menjalankan kegiatan operasional yang
              mencakup produksi, oven, dan sortir. Rincian tahapan khusus untuk
              produk ini akan ditambahkan setelah memperoleh penjelasan dan
              dokumentasi resmi dari koperasi.
            </p>

            <span className="product-detail-placeholder">
              [Tambahkan foto dan tahapan proses produksi produk ini]
            </span>
          </div>
        </section>

        <section className="product-detail-related">
          <div className="product-detail-section-heading">
            <div className="product-detail-section-label">
              <i /> PRODUK LAINNYA
            </div>

            <h2>Jelajahi Produk Mukten Lainnya</h2>
          </div>

          <div className="product-detail-related__grid">
            {(relatedProducts ?? []).map((item) => (
              <article className="product-detail-related-card" key={item.id}>
                <Link
                  href={`/produk/${item.slug}`}
                  className="product-detail-related-card__image"
                >
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    <Package size={32} />
                  )}
                </Link>

                <div>
                  <span>{item.subtitle || "Produk Mukten"}</span>
                  <h3>{item.name}</h3>

                  <Link href={`/produk/${item.slug}`}>
                    Lihat Detail <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="product-detail-cta">
          <div>
            <span className="product-detail-kicker">
              <i /> INFORMASI & PEMESANAN
            </span>

            <h2>Ingin mengetahui lebih lanjut tentang produk ini?</h2>

            <p>
              Hubungi Koperasi Nira Kamukten untuk menanyakan informasi produk
              dan penawaran.
            </p>
          </div>

          <Link href="/kontak">
            <MessageCircle size={17} />
            Hubungi Koperasi
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </main>
    </TranslatedContent>
  );
}
