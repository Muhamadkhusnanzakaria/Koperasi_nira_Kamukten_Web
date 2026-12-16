"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, ArrowLeft, ImagePlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function StructureForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [period, setPeriod] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Foto harus berformat JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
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
      "member-photo",
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !position.trim()) {
      setError("Nama dan jabatan wajib diisi.");
      return;
    }

    const parsedOrder = Number(sortOrder);

    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      setError("Urutan tampil harus berupa angka bulat minimal 0.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    console.log("ADMIN SESSION:", !!session);
    console.log("ADMIN EMAIL:", session?.user?.email);

    let uploadedPath: string | null = null;
    let imageUrl: string | null = null;

    try {
      if (imageFile) {
        const safeFileName = imageFile.name
          .toLowerCase()
          .replace(/[^a-z0-9.-]/g, "-");

        uploadedPath = `board-members/${Date.now()}-${safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from("website-media")
          .upload(uploadedPath, imageFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: imageFile.type,
          });

        if (uploadError) {
          throw new Error(`Gagal mengunggah foto: ${uploadError.message}`);
        }

        const { data } = supabase.storage
          .from("website-media")
          .getPublicUrl(uploadedPath);

        imageUrl = data.publicUrl;
      }

      const { error: insertError } = await supabase
        .from("board_members")
        .insert({
          name: name.trim(),
          position: position.trim(),
          photo_url: imageUrl,
          period: period.trim() || null,
          sort_order: parsedOrder,
          is_active: isActive,
        });

      if (insertError) {
        if (uploadedPath) {
          await supabase.storage.from("website-media").remove([uploadedPath]);
        }

        throw new Error(insertError.message);
      }

      router.push("/admin/Structure");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan data.";

      setError(message);
      setLoading(false);
    }
  }

  return (
    <section className="admin-panel product-form-panel">
      <div className="product-form-heading">
        <div>
          <span className="admin-panel__eyebrow">FORMULIR KEPENGURUSAN</span>
          <h2>Informasi Pengurus</h2>
          <p>Lengkapi data anggota pengurus koperasi.</p>
        </div>

        <Link href="/admin/Structure" className="product-back-link">
          <ArrowLeft size={15} />
          Kembali
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="product-form-field">
          <label htmlFor="member-name">Nama Lengkap *</label>
          <input
            id="member-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Contoh: Budi Santoso"
            required
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="member-position">Jabatan *</label>
          <input
            id="member-position"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            placeholder="Contoh: Ketua Koperasi"
            required
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="member-period">Periode Kepengurusan</label>
          <input
            id="member-period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            placeholder="Contoh: 2025 - 2030"
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="member-order">Urutan Tampil</label>
          <input
            id="member-order"
            type="number"
            min="0"
            step="1"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          />
          <small>Angka lebih kecil akan ditampilkan lebih dahulu.</small>
        </div>

        <div className="product-form-field">
          <label htmlFor="member-status">Status Pengurus</label>
          <select
            id="member-status"
            value={isActive ? "active" : "inactive"}
            onChange={(event) => setIsActive(event.target.value === "active")}
          >
            <option value="active">Aktif</option>
            <option value="inactive">Tidak Aktif</option>
          </select>
        </div>

        <div className="product-form-field">
          <label>Foto Pengurus</label>

          <div className="product-image-upload">
            {imagePreview ? (
              <div className="product-image-preview">
                <img src={imagePreview} alt="Preview foto pengurus" />

                <button type="button" onClick={removeImage}>
                  <X size={15} />
                  Hapus Foto
                </button>
              </div>
            ) : (
              <label htmlFor="member-photo" className="product-upload-label">
                <ImagePlus size={24} />
                <strong>Pilih Foto Pengurus</strong>
                <small>JPG, PNG atau WebP · Maksimal 5 MB</small>
              </label>
            )}

            <input
              id="member-photo"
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
          <strong>Informasi publikasi</strong>
          <span>
            Pengurus dengan status Aktif akan ditampilkan pada halaman Tentang
            Kami.
          </span>
        </div>

        <div className="product-form-actions">
          <Link href="/admin/Structure" className="product-cancel-button">
            Batal
          </Link>

          <button type="submit" disabled={loading}>
            <Save size={16} />
            {loading ? "Menyimpan..." : "Simpan Pengurus"}
          </button>
        </div>
      </form>
    </section>
  );
}
