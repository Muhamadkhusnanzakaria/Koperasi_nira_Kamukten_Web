"use client";

import Image from "next/image";
import Link from "next/link";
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
import { useLanguage } from "@/components/providers/LanguageProvider";
import HomeScrollReveal from "@/components/HomeScrollReveal";

type HomeProduct = {
  id: string;
  name: string;
  description: string | null;
  subtitle: string | null;
  slug: string;
  image_url: string | null;
};

type HomeAnnouncement = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string | null;
};

type HomeBoardMember = {
  id: string;
  name: string;
  position: string;
  photo_url: string | null;
  period: string | null;
  sort_order: number;
  is_active: boolean;
};

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-kicker">
      <span />
      {children}
    </div>
  );
}

function formatDate(value: string | null, language: "id" | "en") {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function Home() {
  const { language, isLanguageReady } = useLanguage();
  const isEnglish = language === "en";

  const [slide, setSlide] = useState(0);
  const [partnerSlide, setPartnerSlide] = useState(0);

  const [products, setProducts] = useState<HomeProduct[]>([]);
  const [news, setNews] = useState<HomeAnnouncement[]>([]);
  const [boardMembers, setBoardMembers] = useState<HomeBoardMember[]>([]);
  const [boardMembersLoading, setBoardMembersLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [newsLoading, setNewsLoading] = useState(true);

  const slides = [
    {
      kicker: "KOPERASI NIRA KAMUKTEN",
      kickerEn: "KOPERASI NIRA KAMUKTEN",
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
    {
      icon: ShieldCheck,
      label: isEnglish ? "Employment Social Security" : "BPJS\nKetenagakerjaan",
    },
    {
      icon: Gift,
      label: isEnglish ? "Holiday Savings" : "Tabungan\nHari Raya",
    },
    {
      icon: Wrench,
      label: isEnglish ? "Equipment Subsidies" : "Subsidi\nPeralatan",
    },
    {
      icon: Sprout,
      label: isEnglish ? "Dwarf Coconut Planting" : "Penanaman\nKelapa Genjah",
    },
    {
      icon: GraduationCap,
      label: isEnglish
        ? "Social and Education Funds"
        : "Dana Sosial\ndan Pendidikan",
    },
  ];

  const stats = [
    {
      icon: CalendarDays,
      title: isEnglish ? "Established" : "Dirintis",
      value: "2012",
    },
    {
      icon: FileText,
      title: isEnglish ? "Legally Established" : "Berbadan Hukum",
      value: "2013",
    },
    {
      icon: Users,
      title: isEnglish ? "3 Districts" : "3 Kecamatan",
      value: isEnglish ? "Member Areas" : "Wilayah Anggota",
    },
    {
      icon: Leaf,
      title: isEnglish ? "Production" : "Produksi",
      value: isEnglish ? "Sustainable" : "Berkelanjutan",
    },
  ];

  const partners = [
    {
      name: "PT SOA",
      image: "/assets/logo/pt-soa.png",
    },
    {
      name: "Fairtrade",
      image: "/assets/logo/fairtrade.png",
    },
    {
      name: "Mitra Lainnya",
      image: "/assets/logo/mitra-lainnya.png",
    },
    {
      name: isEnglish ? "Local Government" : "Pemerintah Daerah",
      image: null,
    },
    {
      name: isEnglish ? "International Buyers" : "Buyer Internasional",
      image: null,
    },
  ];

  const activeSlide = slides[slide];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  // PARTNERS CAROUSEL AUTOPLAY
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPartnerSlide((current) => (current + 1) % partners.length);
    }, 3500);

    return () => window.clearInterval(timer);
  }, [partners.length]);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadHomeContent() {
      const [productsResult, boardMembersResult, newsResult] =
        await Promise.all([
          supabase
            .from("products")
            .select("id, name, description, subtitle, slug, image_url")
            .eq("status", "published")
            .order("sort_order", { ascending: true })
            .limit(3),
          supabase
            .from("board_members")
            .select(
              "id, name, position, photo_url, period, sort_order, is_active",
            )
            .eq("is_active", true)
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

      if (!boardMembersResult.error) {
        setBoardMembers((boardMembersResult.data ?? []) as HomeBoardMember[]);
      } else {
        console.error(
          "Gagal memuat pengurus Home:",
          boardMembersResult.error.message,
        );
      }

      setBoardMembersLoading(false);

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

  if (!isLanguageReady) {
    return <main className="min-h-screen" />;
  }

  return (
    <main className="home-page">
      <section className="home-hero" id="beranda">
        <Image
          src="/assets/hero/Pohon Kelapa.jpg"
          alt={
            isEnglish
              ? "Coconut sap products"
              : "Produk olahan nira kelapa Mukten"
          }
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
              {isEnglish ? activeSlide.kickerEn : activeSlide.kicker}
            </div>
            <h1>
              <span style={{ display: "block" }}>
                {isEnglish ? activeSlide.firstLineEn : activeSlide.firstLine}
              </span>
              <strong>
                {isEnglish ? activeSlide.highlightEn : activeSlide.highlight}
              </strong>
            </h1>
            <p>
              {isEnglish ? activeSlide.descriptionEn : activeSlide.description}
            </p>
            <div className="hero-buttons">
              <a href="#tentang" className="button-green">
                {isEnglish ? "Get to Know Us" : "Kenal Lebih Dekat"}{" "}
                <ArrowRight size={16} />
              </a>
              <a href="#produk" className="button-ghost">
                {isEnglish ? "View Products" : "Lihat Produk"}
              </a>
            </div>
            <div
              className="hero-dots"
              aria-label={
                isEnglish
                  ? `Slide ${slide + 1} of ${slides.length}`
                  : `Slide ${slide + 1} dari ${slides.length}`
              }
            >
              {slides.map((item, index) => (
                <button
                  key={item.kicker}
                  className={slide === index ? "dot dot-active" : "dot"}
                  onClick={() => setSlide(index)}
                  aria-label={
                    isEnglish
                      ? `Select slide ${index + 1}`
                      : `Pilih slide ${index + 1}`
                  }
                  aria-current={slide === index ? "true" : undefined}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          className="hero-arrow hero-arrow-left"
          onClick={() => changeSlide(-1)}
          aria-label={isEnglish ? "Previous slide" : "Slide sebelumnya"}
        >
          <ChevronLeft />
        </button>
        <button
          className="hero-arrow hero-arrow-right"
          onClick={() => changeSlide(1)}
          aria-label={isEnglish ? "Next slide" : "Slide berikutnya"}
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
            alt={
              isEnglish
                ? "Illustration of a farmer tapping coconut sap"
                : "Ilustrasi petani sedang menyadap nira kelapa"
            }
            fill
            sizes="(max-width: 700px) 100vw, 40vw"
          />
          <button
            className="video-play"
            aria-label={
              isEnglish
                ? "Cooperative profile video is not available yet"
                : "Video profil koperasi belum tersedia"
            }
          >
            <Play size={20} fill="currentColor" />
          </button>
          <span className="video-caption">
            {isEnglish ? "Cooperative Profile" : "Profil Koperasi"}
            <small>{isEnglish ? "profile" : "profil"}</small>
          </span>
        </div>

        <div className="about-copy">
          <SectionKicker>
            {isEnglish ? "ABOUT US" : "TENTANG KAMI"}
          </SectionKicker>
          <h2>
            {isEnglish
              ? "Banjarnegara Coconut Sugar Farmers' Cooperative"
              : "Koperasi Petani Gula Kelapa dari Banjarnegara"}
          </h2>
          <p>
            {isEnglish
              ? "A farmers' organization that sustainably manages coconut sugar potential, strengthens farmers' positions, and delivers value-added products through environmentally friendly agricultural practices."
              : "Organisasi petani yang mengelola potensi gula kelapa secara berkelanjutan, memperkuat posisi petani, dan menghadirkan produk bernilai tambah dengan praktik pertanian yang ramah lingkungan."}
          </p>
          <a href="/tentang-kami" className="button-outline-green">
            {isEnglish ? "Learn More About Us" : "Selengkapnya Tentang Kami"}{" "}
            <ArrowRight size={16} />
          </a>
        </div>
        <div className="about-ornament" aria-hidden="true" />
      </section>
      <section className="home-board-section section-wrap">
        <div className="center-heading">
          <div className="section-kicker centered-kicker">
            <span />
            {isEnglish ? "OUR LEADERSHIP" : "PENGURUS KOPERASI"}
            <span />
          </div>

          <h2>
            {isEnglish ? "Meet Our Board Members" : "Mengenal Pengurus Kami"}
          </h2>

          <p>
            {isEnglish
              ? "The people who guide and develop our cooperative."
              : "Mengenal para pengurus yang berperan dalam mengembangkan koperasi."}
          </p>
        </div>

        <div className="home-board-grid">
          {boardMembersLoading ? (
            <p>Memuat data pengurus...</p>
          ) : boardMembers.length > 0 ? (
            boardMembers.map((member) => (
              <article className="home-board-card" key={member.id}>
                <div className="home-board-photo">
                  {member.photo_url ? (
                    <img src={member.photo_url} alt={member.name} />
                  ) : (
                    <Users size={48} />
                  )}
                </div>

                <div className="home-board-info">
                  <h3>{member.name}</h3>
                  <p>{member.position}</p>
                </div>
              </article>
            ))
          ) : (
            <p>Belum ada data pengurus aktif.</p>
          )}
        </div>

        <div className="home-board-footer">
          <a href="/tentang-kami" className="button-outline-green">
            {isEnglish ? "View All Board Members" : "Lihat Semua Pengurus"}
            <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <section className="home-products section-wrap" id="produk">
        <div className="center-heading">
          <div className="section-kicker centered-kicker">
            <span />
            {isEnglish ? "FEATURED PRODUCTS" : "PRODUK UNGGULAN"}
            <span />
          </div>
          <h2>
            {isEnglish ? "Coconut Sap Products" : "Produk Olahan Nira Kelapa"}
          </h2>
          <p>
            {isEnglish
              ? "High-quality, natural coconut sugar products, processed hygienically."
              : "Produk gula kelapa berkualitas, alami, dan diolah secara higienis."}
          </p>
        </div>

        <div className="home-product-grid">
          {productsLoading ? (
            <p>{isEnglish ? "Loading products..." : "Memuat produk..."}</p>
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
                      (isEnglish
                        ? "Coconut sap products from Koperasi Nira Kamukten."
                        : "Produk olahan nira kelapa dari Koperasi Nira Kamukten.")}
                  </p>
                  <a href={`/produk/${product.slug}`} className="text-link">
                    {isEnglish ? "View Details" : "Lihat Detail"}{" "}
                    <ArrowRight size={14} />
                  </a>
                </div>
              </article>
            ))
          ) : (
            <p>
              {isEnglish
                ? "No products have been published yet."
                : "Belum ada produk yang dipublikasikan."}
            </p>
          )}
        </div>
      </section>

      <section className="member-programs">
        <div className="program-intro">
          <SectionKicker>
            {isEnglish ? "MEMBER PROGRAMS" : "PROGRAM ANGGOTA"}
          </SectionKicker>
          <h2>
            {isEnglish
              ? "Meaningful Empowerment for Farmers"
              : "Pemberdayaan Nyata untuk Petani"}
          </h2>
          <p>
            {isEnglish
              ? "Various programs and services for members to improve welfare, capacity, and the sustainability of farming businesses."
              : "Berbagai program dan layanan bagi anggota untuk meningkatkan kesejahteraan, kapasitas, dan keberlanjutan usaha tani."}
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
            {isEnglish ? "View All Programs" : "Lihat Semua Program"}{" "}
            <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <section className="news-section section-wrap" id="berita">
        <div className="news-intro">
          <SectionKicker>
            {isEnglish ? "NEWS & ACTIVITIES" : "BERITA & KEGIATAN"}
          </SectionKicker>
          <h2>
            {isEnglish
              ? "Cooperative News and Activities"
              : "Kabar dan Aktivitas Koperasi"}
          </h2>
          <p>
            {isEnglish
              ? "Follow the latest activities, programs, and developments from Koperasi Nira Kamukten."
              : "Ikuti berbagai kegiatan, program, dan perkembangan terbaru dari Koperasi Nira Kamukten."}
          </p>

          <Link href="/blog" className="button-outline-green">
            {isEnglish ? "View All Articles" : "Lihat Semua Artikel"}{" "}
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="news-grid">
          {newsLoading ? (
            <p>{isEnglish ? "Loading news..." : "Memuat berita..."}</p>
          ) : news.length > 0 ? (
            news.map((item) => (
              <article className="news-card" key={item.id}>
                <a
                  className="news-photo"
                  href={`/blog/${item.slug}`}
                  aria-label={
                    isEnglish ? `Read ${item.title}` : `Baca ${item.title}`
                  }
                >
                  {item.image_url ? (
                    // URL gambar berasal dari Supabase Storage.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image_url} alt={item.title} />
                  ) : null}
                </a>
                <div className="news-content">
                  <span className="news-date">
                    <CalendarDays size={12} />{" "}
                    {formatDate(item.published_at, language)}
                  </span>
                  <h3>
                    <a href={`/blog/${item.slug}`}>{item.title}</a>
                  </h3>
                </div>
              </article>
            ))
          ) : (
            <p>
              {isEnglish
                ? "No news has been published yet."
                : "Belum ada berita yang dipublikasikan."}
            </p>
          )}
        </div>
      </section>

      <section className="partners-section section-wrap">
        <div className="partners-copy">
          <SectionKicker>
            {isEnglish ? "PARTNERS & COLLABORATION" : "MITRA & KOLABORASI"}
          </SectionKicker>

          <p>
            {isEnglish
              ? "A collaborative space for business development, improving farmers' capacity, and expanding market access."
              : "Ruang kolaborasi untuk pengembangan usaha, peningkatan kapasitas petani, dan perluasan pasar."}
          </p>
        </div>

        {/* CAROUSEL MITRA */}
        <div className="partner-carousel">
          {/* PERTAHANKAN ISI CAROUSEL KAMU DI SINI */}
        </div>
      </section>

      <section className="partnership-cta">
        <Image
          src="/assets/banners/partnership.jpg"
          alt={
            isEnglish
              ? "Coconut plantation landscape"
              : "Ilustrasi lanskap perkebunan kelapa"
          }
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
            <h2>{isEnglish ? "Partner With Us" : "Bermitra Bersama Kami"}</h2>
            <p>
              {isEnglish
                ? "Let's collaborate in developing coconut sugar products and empowering farmers sustainably."
                : "Mari berkolaborasi dalam pengembangan produk gula kelapa dan pemberdayaan petani secara berkelanjutan."}
            </p>
          </div>
          <a href="#kontak" className="cta-button">
            {isEnglish ? "Build a Partnership" : "Jalin Kemitraan"}{" "}
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <HomeScrollReveal />
    </main>
  );
}
