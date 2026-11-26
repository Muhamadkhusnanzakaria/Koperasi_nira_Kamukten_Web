"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, ArrowLeft, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Specification = {
  id: number;
  label: string;
  value: string;
};

export default function ProductForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const [specifications, setSpecifications] = useState<Specification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function addSpecification() {
    setSpecifications((current) => [
      ...current,
      {
        id: Date.now(),
        label: "",
        value: "",
      },
    ]);
  }

  function updateSpecification(
    id: number,
    field: "label" | "value",
    value: string,
  ) {
    setSpecifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  }

  function removeSpecification(id: number) {
    setSpecifications((current) => current.filter((item) => item.id !== id));
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !slug.trim()) {
      setError("Nama produk wajib diisi.");
      return;
    }

    const validSpecifications = specifications.filter(
      (item) => item.label.trim() && item.value.trim(),
    );

    const specificationData = Object.fromEntries(
      validSpecifications.map((item) => [item.label.trim(), item.value.trim()]),
    );

    setLoading(true);

    const supabase = createClient();

    // DEBUG: Periksa sesi dan izin Admin
    const { data: userData, error: userError } = await supabase.auth.getUser();

    const { data: adminCheck, error: adminError } =
      await supabase.rpc("is_admin");

    console.log("=== DEBUG STORAGE UPLOAD ===");
    console.log("Authenticated User:", userData.user?.id);
    console.log("User Error:", userError);
    console.log("Admin Check:", adminCheck);
    console.log("Admin Error:", adminError);
    console.log("============================");

    // Tentukan urutan berikutnya berdasarkan produk terakhir.
    const { data: lastProduct, error: orderError } = await supabase
      .from("products")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (orderError) {
      setLoading(false);
      setError(orderError.message);
      return;
    }

    const nextOrder = (lastProduct?.sort_order ?? 0) + 1;
    let imageUrl: string | null = null;
    let uploadedPath: string | null = null;

    if (imageFile) {
      const safeFileName = imageFile.name
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, "-");

      uploadedPath = `products/${Date.now()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("website-media")
        .upload(uploadedPath, imageFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: imageFile.type,
        });

      if (uploadError) {
        setLoading(false);
        setError(`Gagal mengunggah foto: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("website-media")
        .getPublicUrl(uploadedPath);

      imageUrl = publicUrlData.publicUrl;
    }

    const { error: insertError } = await supabase.from("products").insert({
      name: name.trim(),
      subtitle: subtitle.trim() || null,
      slug: slug.trim(),
      description: description.trim() || null,
      image_url: imageUrl,
      specifications: specificationData,
      status: "published",
      sort_order: nextOrder,
    });

    setLoading(false);

    if (insertError) {
      if (uploadedPath) {
        await supabase.storage.from("website-media").remove([uploadedPath]);
      }

      if (insertError.code === "23505") {
        setError("Slug sudah digunakan. Gunakan nama produk yang berbeda.");
      } else {
        setError(insertError.message);
      }

      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <section className="admin-panel product-form-panel">
      <div className="product-form-heading">
        <div>
          <span className="admin-panel__eyebrow">FORMULIR KATALOG</span>
          <h2>Informasi Produk</h2>
          <p>Lengkapi informasi produk yang akan diterbitkan.</p>
        </div>

        <Link href="/admin/products" className="product-back-link">
          <ArrowLeft size={15} />
          Kembali
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="product-form-field">
          <label htmlFor="name">Nama Produk *</label>
          <input
            id="name"
            value={name}
            onChange={(event) => {
              const value = event.target.value;
              setName(value);
              setSlug(generateSlug(value));
            }}
            placeholder="Contoh: Mukten Coconut Sugar"
            required
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="subtitle">Kategori / Jenis Produk</label>
          <input
            id="subtitle"
            value={subtitle}
            onChange={(event) => setSubtitle(event.target.value)}
            placeholder="Contoh: Gula Kelapa Kristal"
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="slug">Slug URL</label>
          <input
            id="slug"
            value={slug}
            onChange={(event) => setSlug(generateSlug(event.target.value))}
            placeholder="Slug otomatis dari nama produk"
          />
          <small>Dibuat otomatis, tetapi masih bisa disesuaikan.</small>
        </div>

        <div className="product-form-field">
          <label htmlFor="description">Deskripsi Produk</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Tuliskan deskripsi produk..."
          />
        </div>

        <div className="product-form-field">
          <label>Spesifikasi Produk</label>
          <p className="product-spec-hint">
            Tambahkan detail spesifikasi satu per satu jika tersedia.
          </p>

          {specifications.map((item) => (
            <div className="product-spec-row" key={item.id}>
              <input
                value={item.label}
                onChange={(event) =>
                  updateSpecification(item.id, "label", event.target.value)
                }
                placeholder="Nama spesifikasi"
              />

              <input
                value={item.value}
                onChange={(event) =>
                  updateSpecification(item.id, "value", event.target.value)
                }
                placeholder="Nilai spesifikasi"
              />

              <button
                type="button"
                onClick={() => removeSpecification(item.id)}
                aria-label="Hapus spesifikasi"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="product-spec-add"
            onClick={addSpecification}
          >
            <Plus size={15} />
            Tambah Spesifikasi
          </button>
        </div>

        <div className="product-form-field">
          <label htmlFor="product-image">Foto Produk</label>

          <div className="product-image-upload">
            {imagePreview ? (
              <div className="product-image-preview">
                <img src={imagePreview} alt="Preview foto produk" />

                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(imagePreview);
                    setImagePreview("");
                    setImageFile(null);
                  }}
                >
                  Hapus Foto
                </button>
              </div>
            ) : (
              <label htmlFor="product-image" className="product-upload-label">
                <span>+</span>
                <strong>Pilih Foto Produk</strong>
                <small>JPG, PNG atau WebP · Maksimal 5 MB</small>
              </label>
            )}

            <input
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              hidden
            />
          </div>
        </div>

        {error && (
          <div className="product-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="product-publish-note">
          <strong>Publikasi otomatis</strong>
          <span>Produk akan langsung disimpan dengan status Published.</span>
        </div>

        <div className="product-form-actions">
          <Link href="/admin/products" className="product-cancel-button">
            Batal
          </Link>

          <button type="submit" disabled={loading}>
            <Save size={16} />
            {loading ? "Menyimpan..." : "Simpan & Terbitkan"}
          </button>
        </div>
      </form>
    </section>
  );
}
