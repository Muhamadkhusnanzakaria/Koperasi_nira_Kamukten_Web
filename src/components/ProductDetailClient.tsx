"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import { useLanguage } from "@/components/providers/LanguageProvider";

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

type RelatedProduct = {
  id: string;
  name: string;
  subtitle: string | null;
  slug: string;
  image_url: string | null;
};

export default function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: RelatedProduct[];
}) {
  const { language, isLanguageReady } = useLanguage();
  const en = language === "en";
  const [translations, setTranslations] = useState<Record<string, string>>({});

  // Terjemahkan konten deskriptif saja. Nama merek/nama produk tetap asli.
  const textsToTranslate = useMemo(() => {
    const texts = [
      product.subtitle,
      product.description,
      ...Object.entries(product.specifications ?? {}).flatMap(
        ([label, value]) => [label, typeof value === "string" ? value : null],
      ),
      ...relatedProducts.map((item) => item.subtitle),
    ];

    return [
      ...new Set(
        texts.filter(
          (value): value is string =>
            typeof value === "string" && value.trim().length > 0,
        ),
      ),
    ];
  }, [
    product.subtitle,
    product.description,
    product.specifications,
    relatedProducts,
  ]);

  useEffect(() => {
    if (!isLanguageReady || !en || textsToTranslate.length === 0) {
      return;
    }
    const controller = new AbortController();

    async function translateContent() {
      const result: Record<string, string> = {};
      const batches: string[][] = [];
      let batch: string[] = [];
      let batchLength = 0;

      // Batas API: 40 teks, 5.000 karakter per teks, 20.000 karakter per batch.
      for (const text of textsToTranslate) {
        if (text.length > 5000) continue;
        if (batch.length >= 40 || batchLength + text.length > 20000) {
          if (batch.length) batches.push(batch);
          batch = [];
          batchLength = 0;
        }
        batch.push(text);
        batchLength += text.length;
      }
      if (batch.length) batches.push(batch);

      for (const texts of batches) {
        try {
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texts }),
            signal: controller.signal,
          });
          if (!response.ok)
            throw new Error(`Translation API returned ${response.status}`);
          const data: {
            translations?: Record<string, string>;
            warning?: string;
          } = await response.json();
          Object.assign(result, data.translations ?? {});
          if (data.warning) console.warn("Translation warning:", data.warning);
        } catch (error) {
          if (controller.signal.aborted) return;
          console.error("Gagal menerjemahkan konten produk:", error);
        }
      }

      if (!controller.signal.aborted) setTranslations(result);
    }

    translateContent();
    return () => controller.abort();
  }, [en, isLanguageReady, textsToTranslate]);

  const translate = (value: string | null | undefined) => {
    if (!value) return value ?? "";
    return en ? (translations[value] ?? value) : value;
  };

  if (!isLanguageReady) {
    return <main className="product-detail-page" />;
  }

  const t = {
    home: en ? "Home" : "Beranda",
    products: en ? "Products" : "Produk",
    noPhoto: en
      ? "Product photo is not available"
      : "Foto produk belum tersedia",
    product: en ? "Mukten Product" : "Produk Mukten",
    ask: en ? "Ask About This Product" : "Tanyakan Produk",
    back: en ? "Back to catalogue" : "Kembali ke katalog",
    productInfo: en ? "Product Information" : "Informasi produk",
    processed: en ? "Nira-Based Products" : "Produk Olahan Nira",
    processedDesc: en
      ? "Part of Koperasi Nira Kamukten's product range"
      : "Bagian dari produk Koperasi Nira Kamukten",
    farmers: en ? "Developed with Farmers" : "Dikembangkan Bersama Petani",
    farmersDesc: en
      ? "Supporting the business development of member farmers"
      : "Mendukung pengembangan usaha petani anggota",
    info: en ? "Product Details" : "Informasi Produk",
    infoDesc: en
      ? "Specifications are based on the available product data"
      : "Spesifikasi berdasarkan data yang tersedia",
    about: en ? "ABOUT THE PRODUCT" : "TENTANG PRODUK",
    aboutTitle: en ? `Discover ${product.name}` : `Mengenal ${product.name}`,
    cooperativeProduct: en
      ? "A Koperasi Nira Kamukten Product"
      : "Produk Koperasi Nira Kamukten",
    adminInfo: en
      ? "Product information is displayed based on data entered by the cooperative administrator."
      : "Informasi produk disajikan berdasarkan data yang telah dimasukkan oleh pengelola koperasi.",
    productInformation: en ? "PRODUCT INFORMATION" : "INFORMASI PRODUK",
    specifications: en ? "Product Specifications" : "Spesifikasi Produk",
    specificationsDesc: en
      ? "Available product specifications in the catalogue."
      : "Informasi spesifikasi produk yang tersedia dalam katalog.",
    productType: en ? "Product type" : "Jenis produk",
    unavailable: en ? "Not available" : "Belum tersedia",
    otherInfo: en ? "Other information" : "Informasi lainnya",
    process: en ? "PRODUCTION PROCESS" : "PROSES PRODUKSI",
    processTitle: en ? "From Nira to Product" : "Dari Nira Menjadi Produk",
    processDesc: en
      ? "Koperasi Nira Kamukten's operations include production, oven processing, and sorting. Specific stages for this product will be added after receiving official explanations and documentation from the cooperative."
      : "Koperasi Nira Kamukten menjalankan kegiatan operasional yang mencakup produksi, oven, dan sortir. Rincian tahapan khusus untuk produk ini akan ditambahkan setelah memperoleh penjelasan dan dokumentasi resmi dari koperasi.",
    processPlaceholder: en
      ? "[Add photos and production stages for this product]"
      : "[Tambahkan foto dan tahapan proses produksi produk ini]",
    otherProducts: en ? "OTHER PRODUCTS" : "PRODUK LAINNYA",
    explore: en
      ? "Explore More Mukten Products"
      : "Jelajahi Produk Mukten Lainnya",
    viewDetails: en ? "View Details" : "Lihat Detail",
    ordering: en ? "INFORMATION & ORDERING" : "INFORMASI & PEMESANAN",
    ctaTitle: en
      ? "Would you like to know more about this product?"
      : "Ingin mengetahui lebih lanjut tentang produk ini?",
    ctaDesc: en
      ? "Contact Koperasi Nira Kamukten to ask about product information and offers."
      : "Hubungi Koperasi Nira Kamukten untuk menanyakan informasi produk dan penawaran.",
    contact: en ? "Contact the Cooperative" : "Hubungi Koperasi",
    loading: en
      ? "Loading product information..."
      : "Memuat informasi produk...",
  };

  const specifications = Object.entries(product.specifications ?? {}).filter(
    ([, value]) => value !== null && value !== "",
  );

  const translatedDescription = translate(product.description);
  const intro =
    translatedDescription ||
    (en
      ? `Discover ${product.name}, one of Koperasi Nira Kamukten's products. Further information about its characteristics and specifications will be added based on official cooperative data.`
      : `Kenali ${product.name}, salah satu produk Koperasi Nira Kamukten. Informasi lebih lanjut mengenai karakteristik dan spesifikasi produk akan dilengkapi berdasarkan data resmi koperasi.`);

  return (
    <main className="product-detail-page">
      <div className="product-detail-shell">
        <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">{t.home}</Link>
          <span>›</span>
          <Link href="/produk">{t.products}</Link>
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
                <span>{t.noPhoto}</span>
              </div>
            )}
            <span className="product-detail-image-note">{t.product}</span>
          </div>

          <div className="product-detail-hero__copy">
            <span className="product-detail-kicker">
              <i /> {translate(product.subtitle) || t.product}
            </span>
            <h1>{product.name}</h1>
            <p className="product-detail-lead">
              {translate(product.description) ||
                (en
                  ? "Koperasi Nira Kamukten product information."
                  : "Informasi produk Koperasi Nira Kamukten.")}
            </p>
            <div className="product-detail-actions">
              <Link href="/kontak" className="product-detail-button">
                <MessageCircle size={17} /> {t.ask} <ArrowRight size={16} />
              </Link>
              <Link href="/produk" className="product-detail-back">
                <ArrowLeft size={15} /> {t.back}
              </Link>
            </div>
          </div>
        </section>

        <section
          className="product-detail-highlights"
          aria-label={t.productInfo}
        >
          <div>
            <Leaf size={23} />
            <span>
              <strong>{t.processed}</strong>
              <small>{t.processedDesc}</small>
            </span>
          </div>
          <div>
            <UsersRound size={23} />
            <span>
              <strong>{t.farmers}</strong>
              <small>{t.farmersDesc}</small>
            </span>
          </div>
          <div>
            <BadgeCheck size={23} />
            <span>
              <strong>{t.info}</strong>
              <small>{t.infoDesc}</small>
            </span>
          </div>
        </section>

        <section className="product-detail-about">
          <div className="product-detail-section-label">
            <i /> {t.about}
          </div>
          <div className="product-detail-about__grid">
            <div>
              <h2>{t.aboutTitle}</h2>
              <p>{intro}</p>
            </div>
            <div className="product-detail-note">
              <Sprout size={27} />
              <strong>{t.cooperativeProduct}</strong>
              <p>{t.adminInfo}</p>
            </div>
          </div>
        </section>

        <section className="product-detail-specs">
          <div className="product-detail-section-heading">
            <div className="product-detail-section-label">
              <i /> {t.productInformation}
            </div>
            <h2>{t.specifications}</h2>
            <p>{t.specificationsDesc}</p>
          </div>
          <div className="product-detail-spec-grid">
            <div className="product-detail-spec">
              <span>{t.productType}</span>
              <strong>{translate(product.subtitle) || t.unavailable}</strong>
            </div>
            {specifications.length > 0 ? (
              specifications.map(([label, value]) => (
                <div className="product-detail-spec" key={label}>
                  <span>{translate(label)}</span>
                  <strong>
                    {typeof value === "string"
                      ? translate(value)
                      : typeof value === "object"
                        ? JSON.stringify(value)
                        : String(value)}
                  </strong>
                </div>
              ))
            ) : (
              <div className="product-detail-spec">
                <span>{t.otherInfo}</span>
                <strong>{t.unavailable}</strong>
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
              <i /> {t.process}
            </div>
            <h2>{t.processTitle}</h2>
            <p>{t.processDesc}</p>
            <span className="product-detail-placeholder">
              {t.processPlaceholder}
            </span>
          </div>
        </section>

        <section className="product-detail-related">
          <div className="product-detail-section-heading">
            <div className="product-detail-section-label">
              <i /> {t.otherProducts}
            </div>
            <h2>{t.explore}</h2>
          </div>
          <div className="product-detail-related__grid">
            {relatedProducts.map((item) => (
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
                  <span>{translate(item.subtitle) || t.product}</span>
                  <h3>{item.name}</h3>
                  <Link href={`/produk/${item.slug}`}>
                    {t.viewDetails} <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="product-detail-cta">
          <div>
            <span className="product-detail-kicker">
              <i /> {t.ordering}
            </span>
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaDesc}</p>
          </div>
          <Link href="/kontak">
            <MessageCircle size={17} /> {t.contact} <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </main>
  );
}
