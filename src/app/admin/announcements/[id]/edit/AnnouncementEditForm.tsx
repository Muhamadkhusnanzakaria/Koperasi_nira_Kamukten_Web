
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  ImagePlus,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AnnouncementEditFormProps = {
  announcementId: string;
};

type AnnouncementData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  status: string;
  published_at: string | null;
};

export default function AnnouncementEditForm({
  announcementId,
}: AnnouncementEditFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  const [oldImageUrl, setOldImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  const [status, setStatus] = useState("published");
  const [publishedAt, setPublishedAt] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  useEffect(() => {
    let active = true;

    async function fetchAnnouncement() {
      setLoading(true);
      setError("");

      const supabase = createClient();

      const { data, error: fetchError } = await supabase
        .from("announcements")
        .select("*")
        .eq("id", announcementId)
        .maybeSingle();

      if (!active) return;

      if (fetchError) {
        setError(`Gagal mengambil pengumuman: ${fetchError.message}`);
        setLoading(false);
        return;
      }

      if (!data) {
        setError("Pengumuman tidak ditemukan.");
        setLoading(false);
        return;
      }

      const announcement = data as AnnouncementData;

      setTitle(announcement.title);
      setSlug(announcement.slug);
      setExcerpt(announcement.excerpt ?? "");
      setContent(announcement.content ?? "");

      setOldImageUrl(announcement.image_url);
      setImagePreview(announcement.image_url ?? "");

      setStatus(announcement.status);
      setPublishedAt(announcement.published_at);

      setLoading(false);
    }

    fetchAnnouncement();

    return () => {
      active = false;
    };
  }, [announcementId]);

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

    if (imageFile && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setError("");
    setImageFile(file);
    setImageRemoved(false);
    setImagePreview(URL.createObjectURL(file));
  }

  function removeImage() {
    if (imageFile && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview("");
    setImageRemoved(true);

    const input = document.getElementById(
      "announcement-image",
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  function getStoragePath(imageUrl: string | null) {
    if (!imageUrl) return null;

    const marker = "/storage/v1/object/public/website-media/";
    const markerIndex = imageUrl.indexOf(marker);

    if (markerIndex === -1) return null;

    return decodeURIComponent(
      imageUrl.slice(markerIndex + marker.length),
    );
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

    setSaving(true);

    const supabase = createClient();

    let uploadedPath: string | null = null;
    let newImageUrl = oldImageUrl;

    try {
      // Upload foto baru jika dipilih.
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

        newImageUrl = publicUrlData.publicUrl;
      } else if (imageRemoved) {
        newImageUrl = null;
      }

      // Perbarui data pengumuman.
      const { error: updateError } = await supabase
        .from("announcements")
        .update({
          title: title.trim(),
          slug: slug.trim(),
          excerpt: excerpt.trim() || null,
          content: content.trim(),
          image_url: newImageUrl,
          status,
          published_at:
            status === "published"
              ? publishedAt || new Date().toISOString()
              : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", announcementId);

      if (updateError) {
        throw updateError;
      }

      // Hapus foto lama setelah data berhasil diperbarui.
      if (oldImageUrl && (imageFile || imageRemoved)) {
        const oldStoragePath = getStoragePath(oldImageUrl);

        if (oldStoragePath) {
          const { error: removeError } = await supabase.storage
            .from("website-media")
            .remove([oldStoragePath]);

          if (removeError) {
            console.error(
              "Foto lama gagal dihapus:",
              removeError.message,
            );
          }
        }
      }

      router.push("/admin/announcements");
      router.refresh();
    } catch (err) {
      // Bersihkan foto baru jika update database gagal.
      if (uploadedPath) {
        await supabase.storage
          .from("website-media")
          .remove([uploadedPath]);
      }

      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan.";

      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        err.code === "23505"
      ) {
        setError("Slug sudah digunakan. Silakan gunakan slug lain.");
      } else {
        setError(message);
      }

      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="admin-panel announcement-form-panel">
        <div className="announcement-message">
          Memuat data pengumuman...
        </div>
      </section>
    );
  }

  if (error && !title) {
    return (
      <section className="admin-panel announcement-form-panel">
        <div className="announcement-form-error" role="alert">
          {error}
        </div>

        <Link
          href="/admin/announcements"
          className="announcement-back-link"
        >
          <ArrowLeft size={15} />
          Kembali
        </Link>
      </section>
    );
  }

  return (
    <section className="admin-panel announcement-form-panel">
      <div className="announcement-form-heading">
        <div>
          <span className="admin-panel__eyebrow">
            FORMULIR INFORMASI
          </span>
          <h2>Edit Informasi Pengumuman</h2>
          <p>Perbarui informasi pengumuman yang sudah tersimpan.</p>
        </div>

        <Link
          href="/admin/announcements"
          className="announcement-back-link"
        >
          <ArrowLeft size={15} />
          Kembali
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="announcement-form">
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
            required
          />

          <small>Slug dapat disesuaikan secara manual.</small>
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
            required
          />

          <small>Isi pengumuman disimpan sebagai teks biasa.</small>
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

        <div className="announcement-form-field">
          <label htmlFor="announcement-status">
            Status Pengumuman
          </label>

          <select
            id="announcement-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <small>
            Pengumuman berstatus Published akan ditampilkan di website.
          </small>
        </div>

        {error && (
          <div className="announcement-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="announcement-form-actions">
          <Link
            href="/admin/announcements"
            className="announcement-cancel-button"
          >
            Batal
          </Link>

          <button type="submit" disabled={saving}>
            <Save size={16} />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </section>
  );
}
