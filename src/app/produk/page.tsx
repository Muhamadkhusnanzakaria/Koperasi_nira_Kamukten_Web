import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  BadgeCheck,
  Sprout,
  UsersRound,
  ShieldCheck,
  Recycle,
  MessageCircle,
  Droplets,
  CookingPot,
  PackageCheck,
  Wind,
  FlaskConical,
  BookOpenText,
  FileText,
} from "lucide-react";

import { connection } from "next/server";

import ProductsScrollReveal from "./productsScrollReveal";

import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import TranslatedContent from "@/components/TranslatedContent";

type Product = {
  id: string;
  name: string;
  subtitle: string | null;
  slug: string;
  description: string | null;
  image_url: string | null;
  status: string;
  sort_order: number;
};

function ProductImage({ product }: { product: Product }) {
  if (!product.image_url) {
    return (
      <div className="products-card__image-placeholder">
        <PackageCheck size={36} />
        <span>Foto belum tersedia</span>
      </div>
    );
  }

  return (
    <img
      src={product.image_url}
      alt={`${product.name} — ${product.subtitle ?? "Produk Mukten"}`}
      className="products-card__photo"
    />
  );
}

const benefits = [
  { icon: Leaf, title: "Alami", text: "Berbasis nira kelapa pilihan." },
  {
    icon: BadgeCheck,
    title: "Mutu Diperhatikan",
    text: "Pengolahan memperhatikan kebersihan dan kualitas.",
  },
  {
    icon: Sprout,
    title: "Berkelanjutan",
    text: "Mendukung penghidupan petani.",
  },
  {
    icon: UsersRound,
    title: "Produk Koperasi",
    text: "Dikelola bersama petani anggota.",
  },
];

const reasons = [
  {
    icon: Leaf,
    title: "Bahan Berbasis Nira",
    text: "Mengangkat potensi hasil pertanian kelapa.",
  },
  {
    icon: ShieldCheck,
    title: "Proses Terjaga",
    text: "Tahapan pengolahan memperhatikan mutu dan kebersihan.",
  },
  {
    icon: UsersRound,
    title: "Dukung Petani",
    text: "Mengembangkan nilai tambah hasil petani anggota.",
  },
  {
    icon: Recycle,
    title: "Ramah Lingkungan",
    text: "Mendorong pengelolaan usaha yang berkelanjutan.",
  },
];

const process = [
  {
    icon: Droplets,
    number: "01",
    title: "Penyadapan Nira",
    text: "Nira dikumpulkan dari pohon kelapa oleh petani.",
  },
  {
    icon: CookingPot,
    number: "02",
    title: "Pengolahan",
    text: "Nira diolah melalui tahapan produksi sesuai jenis produk.",
  },
  {
    icon: PackageCheck,
    number: "03",
    title: "Pembentukan & Pengemasan",
    text: "Produk disiapkan dan dikemas sesuai bentuknya.",
  },
  {
    icon: Wind,
    number: "04",
    title: "Pemeriksaan Produk",
    text: "Produk diperiksa sebelum siap dipasarkan.",
  },
];

export default function ProdukPage() {
  return (
    <Suspense
      fallback={<main className="products-page">Memuat katalog produk...</main>}
    >
      <ProdukContent />
    </Suspense>
  );
}

async function ProdukContent() {
  await connection();

  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id, name, subtitle, slug, description, image_url, status, sort_order",
    )
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Gagal mengambil produk:", error.message);
  }

  return (
    <TranslatedContent>
    <main className="products-page">
      <section className="products-hero">
        <Image
          src="/assets/hero/home-hero.jpg"
          alt="Rangkaian produk olahan nira kelapa Mukten"
          fill
          priority
          sizes="100vw"
          className="products-hero__image"
        />
        <div className="products-hero__shade" />
        <div className="products-hero__inner">
          <div className="products-breadcrumb">
            <Link href="/">Beranda</Link>
            <span>›</span>
            <strong>Produk</strong>
          </div>
          <div className="products-hero__copy">
            <span className="products-eyebrow">
              <i /> PRODUK KAMI
            </span>
            <h1>
              Produk Olahan
              <br />
              Nira Kelapa
              <br />
              <em>Berkualitas</em>
            </h1>
            <p>
              Hasil olahan nira kelapa yang dikembangkan bersama petani anggota
              Koperasi Nira Kamukten.
            </p>
            <a className="products-primary-button" href="#katalog">
              Jelajahi Produk <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <section className="products-value-strip" aria-label="Nilai produk">
        {benefits.map(({ icon: Icon, title, text }) => (
          <div className="products-value-item" key={title}>
            <span className="products-value-icon">
              <Icon size={32} strokeWidth={1.8} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
          </div>
        ))}
      </section>

      <section className="products-catalog" id="katalog">
        <div className="products-section-heading">
          <span className="products-eyebrow products-eyebrow--dark">
            <i /> KATALOG PRODUK
          </span>
          <h2>Produk Unggulan Kami</h2>
          <p>
            Pilihan produk olahan nira kelapa dengan karakter dan kegunaan
            masing-masing.
          </p>
        </div>
        <div className="products-grid">
          {!products || products.length === 0 ? (
            <p>Belum ada produk yang tersedia.</p>
          ) : (
            products.map((product) => (
              <article
                className="products-card"
                id={product.slug}
                key={product.id}
              >
                <div className="products-card__image">
                  <ProductImage product={product} />
                </div>

                <div className="products-card__body">
                  <span className="products-card__subtitle">
                    {product.subtitle || "Produk Mukten"}
                  </span>

                  <h3>{product.name}</h3>

                  <p>
                    {product.description ||
                      "Informasi produk akan segera dilengkapi."}
                  </p>

                  <div className="products-card__bottom">
                    <span>Produk Mukten</span>
                    <Link href={`/produk/${product.slug}`}>
                      Lihat Detail <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="products-reasons">
        <div className="products-reasons__title">
          <span className="products-eyebrow products-eyebrow--dark">
            <i /> NILAI PRODUK
          </span>
          <h2>
            Mengapa Memilih
            <br />
            Produk Kami?
          </h2>
          <span className="products-title-line" />
        </div>
        {reasons.map(({ icon: Icon, title, text }) => (
          <div className="products-reason" key={title}>
            <Icon size={35} strokeWidth={1.7} />
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <section className="products-process" id="proses-produksi">
        <div className="products-process__intro">
          <span className="products-eyebrow products-eyebrow--dark">
            <i /> DARI NIRA MENJADI PRODUK
          </span>
          <h2>Proses Produksi</h2>
          <p>
            Pengolahan nira kelapa menjadi produk bernilai tambah bersama petani
            anggota.
          </p>
        </div>
        <div className="products-process__steps">
          {process.map(({ icon: Icon, number, title, text }, index) => (
            <div className="products-process__step" key={number}>
              <div className="products-process__visual">
                <Icon size={44} strokeWidth={1.45} />
                <span>{number}</span>
              </div>
              <strong>{title}</strong>
              <p>{text}</p>
              {index < process.length - 1 && (
                <ArrowRight className="products-process__arrow" size={20} />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="products-research" id="referensi-ilmiah">
        <div className="products-research__visual">
          <Image
            src="/assets/about/ilusrasi.jpg"
            alt="Foto kegiatan penelitian atau pengujian produk"
            fill
            sizes="(max-width: 700px) 100vw, 30vw"
          />
        </div>

        <div className="products-research__content">
          <div className="products-research__heading">
            <div>
              <span className="products-eyebrow products-eyebrow--dark">
                <i /> REFERENSI ILMIAH
              </span>
              <h2>Research &amp; Scientific References</h2>
              <p>
                Beberapa penelitian ilmiah yang relevan dengan gula kelapa,
                proses pengolahan, dan karakteristik produk.
              </p>
            </div>
            <a className="products-research__all" href="#referensi-ilmiah">
              Lihat Semua Penelitian <ArrowRight size={16} />
            </a>
          </div>

          <div className="products-research__cards">
            <article className="products-research-card">
              <span className="products-research-card__tag">
                Jurnal Ilmiah · Pangan & Potensi Pasar
              </span>
              <h3>Crystal Coconut Sugar: Health Benefits and Market Potential</h3>
              <div className="products-research-card__meta">
                <span>
                  <BookOpenText size={13} /> Indonesian Journal of Food Technology
                </span>
                <i />
                <span>2024</span>
              </div>
              <p className="products-research-card__summary">
                Mengulas karakteristik gula kelapa kristal, indeks glikemik
                35–44 yang dilaporkan dalam penelitian, kandungan nutrisi dan
                antioksidan, serta potensi pengembangannya sebagai komoditas
                ekspor, termasuk dari Banyumas.
              </p>
              <a
                href="https://jos.unsoed.ac.id/index.php/ijft/article/view/14035"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Baca jurnal Crystal Coconut Sugar: Health Benefits and Market Potential"
              >
                Baca Penelitian <ArrowRight size={13} />
              </a>
              <FileText
                className="products-research-card__icon"
                size={35}
                strokeWidth={1.5}
              />
            </article>

            <article className="products-research-card">
              <span className="products-research-card__tag">
                Jurnal Ilmiah · Proses Produksi
              </span>
              <h3>Proses Produksi Gula Semut Standar Ekspor di Koperasi Nira Kamukten</h3>
              <div className="products-research-card__meta">
                <span>
                  <BookOpenText size={13} /> AGRONOMIKA · Universitas Duta Bangsa
                </span>
                <i />
                <span>2023</span>
              </div>
              <p className="products-research-card__summary">
                Mengidentifikasi alur produksi gula semut dari petani hingga
                produk keluar koperasi, serta penerapan dua SOP utama:
                SOP Produksi dan SOP Sortir.
              </p>
              <a
                href="https://www.journal.uniba.ac.id/index.php/AGR/article/view/926"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Baca jurnal Proses Produksi Gula Semut Standar Ekspor di Koperasi Nira Kamukten"
              >
                Baca Penelitian <ArrowRight size={13} />
              </a>
              <FileText
                className="products-research-card__icon"
                size={35}
                strokeWidth={1.5}
              />
            </article>
          </div>
        </div>
      </section>

      <section className="products-cta">
        <Image
          src="/assets/banners/partnership.jpg"
          alt=""
          fill
          sizes="100vw"
          className="products-cta__image"
        />
        <div className="products-cta__overlay" />
        <div className="products-cta__content">
          <span className="products-eyebrow">KEMITRAAN & DISTRIBUSI</span>
          <h2>
            Ingin Menjadi Mitra
            <br />
            atau Distributor?
          </h2>
          <p>
            Mari kembangkan pasar produk olahan nira kelapa bersama Koperasi
            Nira Kamukten.
          </p>
        </div>
        <Link href="/kontak" className="products-cta__button">
          <MessageCircle size={18} /> Hubungi Kami Sekarang{" "}
          <ArrowRight size={17} />
        </Link>
      </section>
      <ProductsScrollReveal />
    </main>
    </TranslatedContent>
  );
}
