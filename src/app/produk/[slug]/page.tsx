import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import ProductDetailClient from "@/components/ProductDetailClient";
import "./product-detail.css";

import ProductDetailScrollReveal from "@/components/ProductsDetailScrollReveal";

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

  if (!product) notFound();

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

  return (
    <>
      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts ?? []}
      />

      <ProductDetailScrollReveal />
    </>
  );
}
