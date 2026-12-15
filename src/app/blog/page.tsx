import TranslatedContent from "@/components/TranslatedContent";

import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarDays,
  Megaphone,
  Mail,
  Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

import BlogScrollReveal from "@/components/BlogScrollReveal";


type Announcement = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
};

const FALLBACK_IMAGE = "/assets/about/farmer-profile.jpg";

function formatDate(date: string | null) {
  if (!date) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export default async function BlogPage() {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("announcements")
    .select(
      "id, title, slug, excerpt, content, image_url, status, published_at, created_at"
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const announcements = (data ?? []) as Announcement[];

  const featured = announcements[0];
  const articles = announcements.slice(1);

  return (
    <TranslatedContent>
      <main className="blog-page">
      <section className="blog-hero">
        <Image
          src="/assets/hero/Community Training Group Portrait.png"
          alt="Produk olahan nira kelapa Koperasi Nira Kamukten"
          fill
          priority
          sizes="100vw"
          className="blog-hero__image"
        />

        <div className="blog-hero__shade" />

        <div className="blog-hero__inner">
          <div className="blog-breadcrumb">
            <Link href="/">Beranda</Link>
            <span>›</span>
            <strong>Blog</strong>
          </div>

          <div className="blog-hero__copy">
            <span className="blog-eyebrow">
              <i /> BLOG
            </span>

            <h1>
              Pengumuman
              <br />
              dan Informasi
              <br />
              Koperasi
            </h1>

            <p>
              Temukan pengumuman resmi, kegiatan terbaru, dan informasi
              penting seputar Koperasi Nira Kamukten.
            </p>

            <span className="blog-title-mark" />
          </div>
        </div>
      </section>

      {error ? (
        <section className="blog-listing">
          <p>Maaf, pengumuman belum dapat dimuat. Silakan coba kembali.</p>
        </section>
      ) : featured ? (
        <>
          <section className="blog-featured">
            <div className="blog-featured__image">
              <Image
                src={featured.image_url || FALLBACK_IMAGE}
                alt={featured.title}
                fill
                unoptimized
                sizes="(max-width: 700px) 100vw, 55vw"
              />
            </div>

            <div className="blog-featured__copy">
              <span className="blog-category">
                <Megaphone size={15} /> Pengumuman Terbaru
              </span>

              <span className="blog-date">
                <CalendarDays size={13} />
                {formatDate(featured.published_at || featured.created_at)}
              </span>

              <h2>{featured.title}</h2>

              <p>
                {featured.excerpt || "Baca informasi selengkapnya dari koperasi."}
              </p>

              <Link
                href={`/blog/${featured.slug}`}
                className="blog-read-button"
              >
                Baca Selengkapnya <ArrowRight size={16} />
              </Link>
            </div>
          </section>

          <section className="blog-listing" id="artikel">
            <div className="blog-section-heading">
              <span className="blog-heading-line" />
              <h2>Pengumuman &amp; Informasi Terbaru</h2>
            </div>

            {articles.length > 0 ? (
              <div className="blog-grid">
                {articles.map((article) => (
                  <article className="blog-card" key={article.id}>
                    <Link
                      href={`/blog/${article.slug}`}
                      className="blog-card__image"
                      aria-label={`Baca ${article.title}`}
                    >
                      <Image
                        src={article.image_url || FALLBACK_IMAGE}
                        alt={article.title}
                        fill
                        unoptimized
                        sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 33vw"
                      />
                    </Link>

                    <div className="blog-card__body">
                      <div className="blog-card__meta">
                        <span>
                          <CalendarDays size={12} />
                          {formatDate(
                            article.published_at || article.created_at
                          )}
                        </span>
                        <span>Pengumuman</span>
                      </div>

                      <h3>
                        <Link href={`/blog/${article.slug}`}>
                          {article.title}
                        </Link>
                      </h3>

                      <p>
                        {article.excerpt || "Baca informasi selengkapnya."}
                      </p>

                      <Link
                        href={`/blog/${article.slug}`}
                        className="blog-card__link"
                      >
                        Baca Selengkapnya <ArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p>Belum ada pengumuman lainnya.</p>
            )}
          </section>
        </>
      ) : (
        <section className="blog-listing" id="artikel">
          <div className="blog-section-heading">
            <span className="blog-heading-line" />
            <h2>Pengumuman &amp; Informasi Terbaru</h2>
          </div>

          <p>Belum ada pengumuman yang dipublikasikan.</p>
        </section>
      )}

      <section className="blog-newsletter">
        <Image
          src="/assets/banners/partnership.jpg"
          alt=""
          fill
          sizes="100vw"
          className="blog-newsletter__image"
        />

        <div className="blog-newsletter__shade" />

        <div className="blog-newsletter__intro">
          <Send size={39} strokeWidth={1.5} />

          <div>
            <h2>Dapatkan Informasi Terbaru</h2>
            <p>
              Ikuti kabar dan pengumuman terbaru dari Koperasi Nira Kamukten.
            </p>
          </div>
        </div>

        <form className="blog-newsletter__form" action="/kontak">
          <Mail size={16} />
          <input
            type="email"
            name="email"
            placeholder="Masukkan email Anda"
            aria-label="Alamat email"
          />
          <button type="submit">
            Berlangganan <ArrowRight size={15} />
          </button>
        </form>
      </section>

      <BlogScrollReveal />
    </main>
      </TranslatedContent>
  );
}
