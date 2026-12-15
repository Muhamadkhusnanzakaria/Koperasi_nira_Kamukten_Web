import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyLinkButton from "./CopyLinkButton";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Tag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import "./blog-detail.css";
import { connection } from "next/server";
import TranslatedContent from "@/components/TranslatedContent";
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

function getReadingTime(content: string) {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} menit baca`;
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("announcements")
    .select(
      "id, title, slug, excerpt, content, image_url, status, published_at, created_at",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const article = data as Announcement;

  const paragraphs = (article.content || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const { data: relatedData } = await supabase
    .from("announcements")
    .select(
      "id, title, slug, excerpt, content, image_url, status, published_at, created_at",
    )
    .eq("status", "published")
    .neq("slug", slug)
    .order("published_at", { ascending: false })
    .limit(3);

  const related = (relatedData ?? []) as Announcement[];

  const publishedDate = article.published_at || article.created_at;

  return (
    <TranslatedContent>
      <main className="blog-detail-page">
      <div className="blog-detail-breadcrumb">
        <Link href="/">Beranda</Link>
        <span>›</span>
        <Link href="/blog">Blog</Link>
        <span>›</span>
        <strong>Pengumuman</strong>
      </div>

      <article className="blog-detail">
        <header className="blog-detail__header">
          <span className="blog-detail__category">
            <Tag size={14} /> Pengumuman
          </span>

          <h1>{article.title}</h1>

          {article.excerpt && (
            <p className="blog-detail__excerpt">{article.excerpt}</p>
          )}

          <div className="blog-detail__meta">
            <span>
              <CalendarDays size={15} />
              {formatDate(publishedDate)}
            </span>

            <span>
              <Clock3 size={15} />
              {getReadingTime(article.content || "")}
            </span>
          </div>
        </header>

        <div className="blog-detail__cover">
          <Image
            src={article.image_url || FALLBACK_IMAGE}
            alt={article.title}
            fill
            priority
            unoptimized
            sizes="(max-width: 800px) 100vw, 1100px"
          />
        </div>

        <div className="blog-detail__layout">
          <div className="blog-detail__content">
            {paragraphs.length > 0 ? (
              <section className="blog-detail__section">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </section>
            ) : (
              <p>Belum ada isi pengumuman.</p>
            )}

            <div className="blog-detail__share">
              <strong>Bagikan informasi ini</strong>
              <CopyLinkButton />
            </div>

            <Link href="/blog" className="blog-detail__back">
              <ArrowLeft size={16} /> Kembali ke Blog
            </Link>
          </div>

          <aside className="blog-detail__sidebar">
            <div className="blog-detail__sidebar-card">
              <span className="blog-detail__sidebar-label">TENTANG KAMI</span>
              <h3>Koperasi Nira Kamukten</h3>
              <p>
                Informasi kegiatan, pengembangan, dan produk olahan nira kelapa
                dari koperasi.
              </p>
              <Link href="/tentang-kami">
                Kenali Koperasi <ArrowRight size={14} />
              </Link>
            </div>

            <div className="blog-detail__sidebar-card blog-detail__sidebar-card--green">
              <span className="blog-detail__sidebar-label">INFORMASI</span>
              <h3>Ingin mengetahui lebih lanjut?</h3>
              <p>Hubungi koperasi untuk mendapatkan informasi resmi.</p>
              <Link href="/kontak">
                Hubungi Kami <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="blog-detail-related">
          <div className="blog-section-heading">
            <span className="blog-heading-line" />
            <h2>Informasi Lainnya</h2>
          </div>

          <div className="blog-grid">
            {related.map((item) => (
              <article className="blog-card" key={item.id}>
                <Link href={`/blog/${item.slug}`} className="blog-card__image">
                  <Image
                    src={item.image_url || FALLBACK_IMAGE}
                    alt={item.title}
                    fill
                    unoptimized
                    sizes="(max-width: 700px) 100vw, 33vw"
                  />
                </Link>

                <div className="blog-card__body">
                  <div className="blog-card__meta">
                    <span>
                      <CalendarDays size={12} />
                      {formatDate(item.published_at || item.created_at)}
                    </span>
                    <span>Pengumuman</span>
                  </div>

                  <h3>
                    <Link href={`/blog/${item.slug}`}>{item.title}</Link>
                  </h3>

                  <p>{item.excerpt || "Baca informasi selengkapnya."}</p>

                  <Link href={`/blog/${item.slug}`} className="blog-card__link">
                    Baca Selengkapnya <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <BlogScrollReveal />
    </main>
      </TranslatedContent>
  );
}
