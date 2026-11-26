
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, ArrowLeft, Plus, Trash2, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Specification = {
  id: number;
  label: string;
  value: string;
};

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

function generateSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getStoragePath(url: string) {
  const marker = "/storage/v1/object/public/website-media/";
  const index = url.indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(url.slice(index + marker.length));
}

export default function ProductEditForm({
  productId,
}: {
  productId: string;
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [specifications, setSpecifications] = useState<Specification[]>([]);
  const [currentImage, setCurrentImage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setError(error?.message || "Produk tidak ditemukan.");
        setLoading(false);
        return;
      }

      const product = data as Product;

      setName(product.name);
      setSubtitle(product.subtitle || "");
      setSlug(product.slug);
      setDescription(product.description || "");
      setCurrentImage(product.image_url || "");

      const entries = Object.entries(product.specifications || {});

      setSpecifications(
        entries.map(([label, value], index) => ({
          id: index + 1,
          label,
          value: String(value ?? ""),
        }))
      );

      setLoading(false);
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [productId]);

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
    value: string
  ) {
    setSpecifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  }

  function removeSpecification(id: number) {
    setSpecifications((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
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

    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveCurrentImage(false);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !slug.trim()) {
      setError("Nama produk dan slug wajib diisi.");
      return;
    }

    const validSpecifications = specifications.filter(
      (item) => item.label.trim() && item.value.trim()
    );

    const specificationData = Object.fromEntries(
      validSpecifications.map((item) => [
        item.label.trim(),
        item.value.trim(),
      ])
    );

    setSaving(true);

    const supabase = createClient();

    let nextImageUrl: string | null = removeCurrentImage
      ? null
      : currentImage || null;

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
        setSaving(false);
        setError(`Gagal mengunggah foto: ${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage
        .from("website-media")
        .getPublicUrl(uploadedPath);

      nextImageUrl = data.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("products")
      .update({
        name: name.trim(),
        subtitle: subtitle.trim() || null,
        slug: slug.trim(),
        description: description.trim() || null,
        image_url: nextImageUrl,
        specifications: specificationData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId);

    if (updateError) {
      if (uploadedPath) {
        await supabase.storage
          .from("website-media")
          .remove([uploadedPath]);
      }

      setSaving(false);

      setError(
        updateError.code === "23505"
          ? "Slug sudah digunakan oleh produk lain."
          : updateError.message
      );

      return;
    }

    // Hapus foto lama hanya setelah data baru berhasil disimpan.
    if ((imageFile || removeCurrentImage) && currentImage) {
      const oldPath = getStoragePath(currentImage);

      if (oldPath) {
        const { error: deleteError } = await supabase.storage
          .from("website-media")
          .remove([oldPath]);

        if (deleteError) {
          console.warn("Foto lama belum berhasil dihapus:", deleteError.message);
        }
      }
    }

    setSaving(false);
    router.push("/admin/products");
    router.refresh();
  }

  if (loading) {
    return (
      <section className="admin-panel product-form-panel">
        <div className="product-message">Memuat data produk...</div>
      </section>
    );
  }

  if (error && !name) {
    return (
      <section className="admin-panel product-form-panel">
        <div className="product-form-error">{error}</div>
        <Link href="/admin/products" className="product-back-link">
          <ArrowLeft size={15} /> Kembali ke daftar produk
        </Link>
      </section>
    );
  }

  return (
    <section className="admin-panel product-form-panel">
      <div className="product-form-heading">
        <div>
          <span className="admin-panel__eyebrow">FORMULIR KATALOG</span>
          <h2>Informasi Produk</h2>
          <p>Ubah informasi produk yang sudah tersimpan.</p>
        </div>

        <Link href="/admin/products" className="product-back-link">
          <ArrowLeft size={15} />
          Kembali
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="product-form-field">
          <label htmlFor="edit-name">Nama Produk *</label>
          <input
            id="edit-name"
            value={name}
            onChange={(event) => {
              const value = event.target.value;
              setName(value);
              setSlug(generateSlug(value));
            }}
            required
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="edit-subtitle">Kategori / Jenis Produk</label>
          <input
            id="edit-subtitle"
            value={subtitle}
            onChange={(event) => setSubtitle(event.target.value)}
            placeholder="Contoh: Gula Kelapa Kristal"
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="edit-slug">Slug URL *</label>
          <input
            id="edit-slug"
            value={slug}
            onChange={(event) => setSlug(generateSlug(event.target.value))}
            required
          />
          <small>Slug digunakan sebagai alamat halaman detail produk.</small>
        </div>

        <div className="product-form-field">
          <label htmlFor="edit-description">Deskripsi Produk</label>
          <textarea
            id="edit-description"
            rows={5}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Tuliskan deskripsi produk..."
          />
        </div>

        <div className="product-form-field">
          <label>Spesifikasi Produk</label>
          <p className="product-spec-hint">
            Ubah, hapus, atau tambahkan spesifikasi produk.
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
          <label>Foto Produk</label>

          <div className="product-image-upload">
            {imagePreview || (currentImage && !removeCurrentImage) ? (
              <div className="product-image-preview">
                <img
                  src={imagePreview || currentImage}
                  alt="Preview foto produk"
                />

                <button
                  type="button"
                  onClick={() => {
                    if (imagePreview) URL.revokeObjectURL(imagePreview);
                    setImagePreview("");
                    setImageFile(null);
                    setRemoveCurrentImage(true);
                  }}
                >
                  Hapus Foto
                </button>
              </div>
            ) : (
              <label
                htmlFor="edit-product-image"
                className="product-upload-label"
              >
                <span>+</span>
                <strong>Pilih Foto Produk</strong>
                <small>JPG, PNG atau WebP · Maksimal 5 MB</small>
              </label>
            )}

            <input
              id="edit-product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              hidden
            />

            {removeCurrentImage && !imageFile && (
              <small>Foto lama akan dihapus setelah perubahan disimpan.</small>
            )}

            {currentImage && removeCurrentImage && (
              <button
                type="button"
                className="product-spec-add"
                onClick={() => setRemoveCurrentImage(false)}
              >
                Batalkan penghapusan foto
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="product-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="product-publish-note">
          <strong>Status publikasi</strong>
          <span>
            Status produk tidak diubah. Produk tetap mengikuti status
            publikasi sebelumnya.
          </span>
        </div>

        <div className="product-form-actions">
          <Link href="/admin/products" className="product-cancel-button">
            Batal
          </Link>

          <button type="submit" disabled={saving}>
            {saving ? (
              <LoaderCircle size={16} />
            ) : (
              <Save size={16} />
            )}
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </section>
  );
}
