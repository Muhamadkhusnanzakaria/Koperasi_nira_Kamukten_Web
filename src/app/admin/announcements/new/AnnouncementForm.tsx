
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  ImagePlus,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AnnouncementForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Foto harus berformat JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("Ukuran foto maksimal 50 MB.");
      event.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function removeImage() {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview("");

    const input = document.getElementById(
      "announcement-image",
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (!title.trim() || !slug.trim()) {
      setError("Judul dan slug pengumuman wajib diisi.");
      return;
    }

    if (!content.trim()) {
      setError("Isi pengumuman wajib diisi.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    let uploadedPath: string | null = null;
    let imageUrl: string | null = null;

    try {
      // Upload foto jika admin memilih gambar.
      if (imageFile) {
        const safeFileName = imageFile.name
          .toLowerCase()
          .replace(/[^a-z0-9.-]/g, "-");

        uploadedPath = `announcements/${Date.now()}-${safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from("website-media")
          .upload(uploadedPath, imageFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: imageFile.type,
          });

        if (uploadError) {
          throw new Error(
            `Gagal mengunggah foto: ${uploadError.message}`,
          );
        }

        const { data: publicUrlData } = supabase.storage
          .from("website-media")
          .getPublicUrl(uploadedPath);

        imageUrl = publicUrlData.publicUrl;
      }

      // Simpan pengumuman langsung dengan status Published.
      const { error: insertError } = await supabase
        .from("announcements")
        .insert({
          title: title.trim(),
          slug: slug.trim(),
          excerpt: excerpt.trim() || null,
          content: content.trim(),
          image_url: imageUrl,
          status: "published",
          published_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      if (insertError) {
        throw insertError;
      }

      router.push("/admin/announcements");
      router.refresh();
    } catch (err) {
      // Jika penyimpanan database gagal, bersihkan foto yang
      // telanjur berhasil diunggah.
      if (uploadedPath) {
        await supabase.storage
          .from("website-media")
          .remove([uploadedPath]);
      }

      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan.";

      if ("code" in (err as object) && (err as { code?: string }).code === "23505") {
        setError("Slug sudah digunakan. Silakan gunakan slug lain.");
      } else {
        setError(message);
      }

      setLoading(false);
    }
  }

  return (
    <section className="admin-panel announcement-form-panel">
      <div className="announcement-form-heading">
        <div>
          <span className="admin-panel__eyebrow">
            FORMULIR INFORMASI
          </span>
          <h2>Informasi Pengumuman</h2>
          <p>Lengkapi informasi sebelum menerbitkan pengumuman.</p>
        </div>

        <Link
          href="/admin/announcements"
          className="announcement-back-link"
        >
          <ArrowLeft size={15} />
          Kembali
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="announcement-form"
      >
        <div className="announcement-form-field">
          <label htmlFor="announcement-title">
            Judul Pengumuman *
          </label>

          <input
            id="announcement-title"
            value={title}
            onChange={(event) => {
              const value = event.target.value;
              setTitle(value);
              setSlug(generateSlug(value));
            }}
            placeholder="Contoh: Informasi Kegiatan Koperasi"
            required
          />
        </div>

        <div className="announcement-form-field">
          <label htmlFor="announcement-slug">
            Slug URL *
          </label>

          <input
            id="announcement-slug"
            value={slug}
            onChange={(event) =>
              setSlug(generateSlug(event.target.value))
            }
            placeholder="Slug otomatis dari judul"
            required
          />

          <small>
            Dibuat otomatis dari judul dan masih bisa diedit.
          </small>
        </div>

        <div className="announcement-form-field">
          <label htmlFor="announcement-excerpt">
            Ringkasan Pengumuman
          </label>

          <textarea
            id="announcement-excerpt"
            rows={3}
            value={excerpt}
            onChange={(event) => setExcerpt(event.target.value)}
            placeholder="Tuliskan ringkasan singkat pengumuman..."
          />
        </div>

        <div className="announcement-form-field">
          <label htmlFor="announcement-content">
            Isi Pengumuman *
          </label>

          <textarea
            id="announcement-content"
            rows={10}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Tuliskan isi lengkap pengumuman..."
            required
          />

          <small>
            Isi pengumuman disimpan sebagai teks biasa.
          </small>
        </div>

        <div className="announcement-form-field">
          <label>Foto Pengumuman</label>

          <div className="announcement-image-upload">
            {imagePreview ? (
              <div className="announcement-image-preview">
                <img
                  src={imagePreview}
                  alt="Preview foto pengumuman"
                />

                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Hapus foto"
                >
                  <X size={15} />
                  Hapus Foto
                </button>
              </div>
            ) : (
              <label
                htmlFor="announcement-image"
                className="announcement-upload-label"
              >
                <ImagePlus size={30} />
                <strong>Pilih Foto Pengumuman</strong>
                <small>
                  JPG, PNG atau WebP · Maksimal 50 MB
                </small>
              </label>
            )}

            <input
              id="announcement-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              hidden
            />
          </div>
        </div>

        {error && (
          <div className="announcement-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="announcement-publish-note">
          <strong>Publikasi otomatis aktif</strong>
          <span>
            Pengumuman akan langsung diterbitkan setelah berhasil disimpan.
          </span>
        </div>

        <div className="announcement-form-actions">
          <Link
            href="/admin/announcements"
            className="announcement-cancel-button"
          >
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
