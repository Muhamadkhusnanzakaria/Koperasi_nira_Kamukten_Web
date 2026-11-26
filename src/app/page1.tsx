"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  Users,
  Sprout,
  Leaf,
  ShieldCheck,
  Gift,
  Wrench,
  GraduationCap,
  Play,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type HomeProduct = {
  id: string;
  name: string;
  description: string | null;
  subtitle: string | null;
  slug: string;
  image_url: string | null;
};
import { useLanguage } from "@/components/providers/LanguageProvider";

type HomeAnnouncement = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string | null;
};


const slides = [
  {
    kicker: "KOPERASI NIRA KAMUKTEN",
    firstLine: "Dari Nira untuk",
    firstLineEn: "From Coconut Sap to",
    highlight: "Kesejahteraan Petani",
    highlightEn: "Farmers' Welfare",
    description:
      "Koperasi petani gula kelapa yang berfokus pada pemberdayaan petani, produksi berkelanjutan, dan pelestarian lingkungan.",
    descriptionEn:
      "A coconut sugar farmers' cooperative focused on farmer empowerment, sustainable production, and environmental preservation.",
  },
  {
    kicker: "PRODUK LOKAL BERKUALITAS",
    kickerEn: "QUALITY LOCAL PRODUCTS",
    firstLine: "Mengolah Nira",
    firstLineEn: "Transforming Coconut Sap",
    highlight: "Menjadi Produk Bernilai",
    highlightEn: "Into Valuable Products",
    description:
      "Mengembangkan potensi gula kelapa melalui pengolahan yang bertanggung jawab dan berorientasi pada kualitas.",
    descriptionEn:
      "Developing the potential of coconut sugar through responsible, quality-oriented processing.",
  },
  {
    kicker: "TUMBUH BERSAMA PETANI",
    kickerEn: "GROWING TOGETHER WITH FARMERS",
    firstLine: "Bersama Petani",
    firstLineEn: "Together with Farmers",
    highlight: "Membangun Masa Depan",
    highlightEn: "Building the Future",
    description:
      "Memperkuat organisasi petani dan membangun kesejahteraan melalui kerja sama yang berkelanjutan.",
    descriptionEn:
      "Strengthening farmer organizations and building prosperity through sustainable cooperation.",
  },
];


const programs = [
  { icon: ShieldCheck, label: "BPJS\nKetenagakerjaan" },
  { icon: Gift, label: "Tabungan\nHari Raya" },
  { icon: Wrench, label: "Subsidi\nPeralatan" },
  { icon: Sprout, label: "Penanaman\nKelapa Genjah" },
  { icon: GraduationCap, label: "Dana Sosial\ndan Pendidikan" },
];

const stats = [
  { icon: CalendarDays, title: "Dirintis", value: "2012" },
  { icon: FileText, title: "Berbadan Hukum", value: "2013" },
  { icon: Users, title: "3 Kecamatan", value: "Wilayah Anggota" },
  { icon: Leaf, title: "Produksi", value: "Berkelanjutan" },
];

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-kicker">
      <span />
      {children}
    </div>
  );
}

function formatDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [products, setProducts] = useState<HomeProduct[]>([]);
  const [news, setNews] = useState<HomeAnnouncement[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [newsLoading, setNewsLoading] = useState(true);

  const activeSlide = slides[slide];

  const { language } = useLanguage();
  const isEnglish = language === "en";

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadHomeContent() {
      const [productsResult, newsResult] = await Promise.all([
        supabase
          .from("products")
          .select("id, name, description, subtitle, slug, image_url")
          .eq("status", "published")
          .order("sort_order", { ascending: true })
          .limit(3),
        supabase
          .from("announcements")
          .select("id, title, slug, excerpt, image_url, published_at")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(3),
      ]);

      if (!active) return;

      if (!productsResult.error) {
        setProducts((productsResult.data ?? []) as HomeProduct[]);
      } else {
        console.error(
          "Gagal memuat produk Home:",
          productsResult.error.message,
        );
      }
      if (!newsResult.error) {
        setNews((newsResult.data ?? []) as HomeAnnouncement[]);
      } else {
        console.error("Gagal memuat berita Home:", newsResult.error.message);
      }

      setProductsLoading(false);
      setNewsLoading(false);
    }

    loadHomeContent();
    return () => {
      active = false;
    };
  }, []);

  const changeSlide = (direction: number) => {
    setSlide(
      (current) => (current + direction + slides.length) % slides.length,
    );
  };

  return (
    <main>
      <section className="home-hero" id="beranda">
        <Image
          src="/assets/hero/Pohon Kelapa.jpg"
          alt="Produk olahan nira kelapa Mukten"
          fill
          priority
          sizes="100vw"
          className="hero-photo"
        />
        <div className="hero-overlay" />

        <div className="hero-inner">
          <div className="hero-copy" aria-live="polite">
            <div className="hero-kicker">
              <span />
              {activeSlide.kicker}
            </div>
            <h1>
              <span style={{ display: "block" }}>{activeSlide.firstLine}</span>
              <strong>{activeSlide.highlight}</strong>
            </h1>
            <p>{activeSlide.description}</p>
            <div className="hero-buttons">
              <a href="#tentang" className="button-green">
                Kenal Lebih Dekat <ArrowRight size={16} />
              </a>
              <a href="#produk" className="button-ghost">
                Lihat Produk
              </a>
            </div>
            <div
              className="hero-dots"
              aria-label={`Slide ${slide + 1} dari ${slides.length}`}
            >
              {slides.map((item, index) => (
                <button
                  key={item.kicker}
                  className={slide === index ? "dot dot-active" : "dot"}
                  onClick={() => setSlide(index)}
                  aria-label={`Pilih slide ${index + 1}`}
                  aria-current={slide === index ? "true" : undefined}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          className="hero-arrow hero-arrow-left"
          onClick={() => changeSlide(-1)}
          aria-label="Slide sebelumnya"
        >
          <ChevronLeft />
        </button>
        <button
          className="hero-arrow hero-arrow-right"
          onClick={() => changeSlide(1)}
          aria-label="Slide berikutnya"
        >
          <ChevronRight />
        </button>

        <div className="stats-bar">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div className="stat-item" key={item.title}>
                <div className="stat-icon">
                  <Icon size={28} strokeWidth={1.9} />
                </div>
                <div className="stat-copy">
                  <strong>{item.title}</strong>
                  <span
                    className={
                      item.value === "2012" || item.value === "2013"
                        ? "stat-year"
                        : ""
                    }
                  >
                    {item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="about-section section-wrap" id="tentang">
        <div className="about-video">
          <Image
            src="/assets/about/farmer-profile.png"
            alt="Ilustrasi petani sedang menyadap nira kelapa"
            fill
            sizes="(max-width: 700px) 100vw, 40vw"
          />
          <button
            className="video-play"
            aria-label="Video profil koperasi belum tersedia"
          >
            <Play size={20} fill="currentColor" />
          </button>
          <span className="video-caption">
            Profil Koperasi<small>profil</small>
          </span>
        </div>
        <div className="about-copy">
          <SectionKicker>TENTANG KAMI</SectionKicker>
          <h2>Koperasi Petani Gula Kelapa dari Banjarnegara</h2>
          <p>
            Organisasi petani yang mengelola potensi gula kelapa secara
            berkelanjutan, memperkuat posisi petani, dan menghadirkan produk
            bernilai tambah dengan praktik pertanian yang ramah lingkungan.
          </p>
          <a href="/tentang-kami" className="button-outline-green">
            Selengkapnya Tentang Kami <ArrowRight size={16} />
          </a>
        </div>
        <div className="about-ornament" aria-hidden="true" />
      </section>

      <section className="home-products section-wrap" id="produk">
        <div className="center-heading">
          <div className="section-kicker centered-kicker">
            <span /> PRODUK UNGGULAN <span />
          </div>
          <h2>Produk Olahan Nira Kelapa</h2>
          <p>
            Produk gula kelapa berkualitas, alami, dan diolah secara higienis.
          </p>
        </div>

        <div className="home-product-grid">
          {productsLoading ? (
            <p>Memuat produk...</p>
          ) : products.length > 0 ? (
            products.map((product) => (
              <article className="home-product-card" key={product.id}>
                <div className="home-product-photo">
                  {product.image_url ? (
                    // URL gambar berasal dari Supabase Storage.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.image_url} alt={product.name} />
                  ) : null}
                </div>
                <div className="home-product-info">
                  <h3>{product.name}</h3>
                  <p>
                    {product.description ||
                      product.subtitle ||
                      "Produk olahan nira kelapa dari Koperasi Nira Kamukten."}
                  </p>
                  <a href={`/produk/${product.slug}`} className="text-link">
                    Lihat Detail <ArrowRight size={14} />
                  </a>
                </div>
              </article>
            ))
          ) : (
            <p>Belum ada produk yang dipublikasikan.</p>
          )}
        </div>
      </section>

      <section className="member-programs">
        <div className="program-intro">
          <SectionKicker>PROGRAM ANGGOTA</SectionKicker>
          <h2>Pemberdayaan Nyata untuk Petani</h2>
          <p>
            Berbagai program dan layanan bagi anggota untuk meningkatkan
            kesejahteraan, kapasitas, dan keberlanjutan usaha tani.
          </p>
        </div>
        <div className="program-list">
          {programs.map((program) => {
            const Icon = program.icon;
            return (
              <div className="program-card" key={program.label}>
                <Icon size={33} strokeWidth={1.9} />
                <span>{program.label}</span>
              </div>
            );
          })}
          <a href="/tentang-kami#program" className="all-programs">
            Lihat Semua Program <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <section className="news-section section-wrap" id="berita">
        <div className="news-intro">
          <SectionKicker>BERITA & KEGIATAN</SectionKicker>
          <h2>Kabar dan Aktivitas Koperasi</h2>
          <p>
            Ikuti berbagai kegiatan, program, dan perkembangan terbaru dari
            Koperasi Nira Kamukten.
          </p>
          <a href="/blog" className="button-outline-green">
            Lihat Semua Artikel <ArrowRight size={15} />
          </a>
        </div>
        <div className="news-grid">
          {newsLoading ? (
            <p>Memuat berita...</p>
          ) : news.length > 0 ? (
            news.map((item) => (
              <article className="news-card" key={item.id}>
                <a
                  className="news-photo"
                  href={`/blog/${item.slug}`}
                  aria-label={`Baca ${item.title}`}
                >
                  {item.image_url ? (
                    // URL gambar berasal dari Supabase Storage.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image_url} alt={item.title} />
                  ) : null}
                </a>
                <div className="news-content">
                  <span className="news-date">
                    <CalendarDays size={12} /> {formatDate(item.published_at)}
                  </span>
                  <h3>
                    <a href={`/blog/${item.slug}`}>{item.title}</a>
                  </h3>
                </div>
              </article>
            ))
          ) : (
            <p>Belum ada berita yang dipublikasikan.</p>
          )}
        </div>
      </section>

      <section className="partners-section section-wrap">
        <div className="partners-copy">
          <SectionKicker>MITRA & KOLABORASI</SectionKicker>
          <p>
            Ruang kolaborasi untuk pengembangan usaha, peningkatan kapasitas
            petani, dan perluasan pasar.
          </p>
        </div>
        <div className="partner-logos">
          <div className="partner-logo">
            <Image
              src="/assets/logo/pt-soa.png"
              alt="Logo mitra satu"
              fill
              sizes="140px"
            />
          </div>
          <div className="partner-logo">
            <Image
              src="/assets/logo/fairtrade.png"
              alt="Logo mitra dua"
              fill
              sizes="140px"
            />
          </div>
          <div className="partner-logo">
            <Image
              src="/assets/logo/mitra-lainnya.png"
              alt="Logo mitra tiga"
              fill
              sizes="140px"
            />
          </div>
          <div className="partner-text">Pemerintah Daerah</div>
          <div className="partner-text">Buyer Internasional</div>
        </div>
      </section>

      <section className="partnership-cta">
        <Image
          src="/assets/banners/partnership.jpg"
          alt="Ilustrasi lanskap perkebunan kelapa"
          fill
          sizes="100vw"
          className="partnership-photo"
        />
        <div className="partnership-shade" />
        <div className="cta-inner">
          <div className="cta-handshake" aria-hidden="true">
            🤝
          </div>
          <div className="cta-copy">
            <h2>Bermitra Bersama Kami</h2>
            <p>
              Mari berkolaborasi dalam pengembangan produk gula kelapa dan
              pemberdayaan petani secara berkelanjutan.
            </p>
          </div>
          <a href="#kontak" className="cta-button">
            Jalin Kemitraan <ArrowRight size={16} />
          </a>
        </div>
      </section>
    </main>
  );
}
