
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, ArrowLeft, ImagePlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type BoardMember = {
  id: string;
  name: string;
  position: string;
  photo_url: string | null;
  period: string | null;
  sort_order: number;
  is_active: boolean;
};

export default function StructureEditForm({
  member,
}: {
  member: BoardMember;
}) {
  const router = useRouter();

  const [name, setName] = useState(member.name);
  const [position, setPosition] = useState(member.position);
  const [period, setPeriod] = useState(member.period || "");
  const [sortOrder, setSortOrder] = useState(String(member.sort_order));
  const [isActive, setIsActive] = useState(member.is_active);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeOldImage, setRemoveOldImage] = useState(false);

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

    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveOldImage(false);
  }

  function removeNewImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview("");

    const input = document.getElementById(
      "member-photo"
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

    let uploadedPath: string | null = null;
    let imageUrl = removeOldImage ? null : member.photo_url;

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

      const { error: updateError } = await supabase
        .from("board_members")
        .update({
          name: name.trim(),
          position: position.trim(),
          photo_url: imageUrl,
          period: period.trim() || null,
          sort_order: parsedOrder,
          is_active: isActive,
          updated_at: new Date().toISOString(),
        })
        .eq("id", member.id);

      if (updateError) {
        if (uploadedPath) {
          await supabase.storage
            .from("website-media")
            .remove([uploadedPath]);
        }

        throw new Error(updateError.message);
      }

      router.push("/admin/Structure");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memperbarui data."
      );
      setLoading(false);
    }
  }

  return (
    <section className="admin-panel product-form-panel">
      <div className="product-form-heading">
        <div>
          <span className="admin-panel__eyebrow">FORMULIR KEPENGURUSAN</span>
          <h2>Informasi Pengurus</h2>
          <p>Perbarui informasi anggota pengurus koperasi.</p>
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
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="member-position">Jabatan *</label>
          <input
            id="member-position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            required
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="member-period">Periode Kepengurusan</label>
          <input
            id="member-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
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
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>

        <div className="product-form-field">
          <label htmlFor="member-status">Status Pengurus</label>
          <select
            id="member-status"
            value={isActive ? "active" : "inactive"}
            onChange={(e) => setIsActive(e.target.value === "active")}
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
                <img src={imagePreview} alt="Preview foto baru" />
                <button type="button" onClick={removeNewImage}>
                  <X size={15} /> Hapus Foto Baru
                </button>
              </div>
            ) : member.photo_url && !removeOldImage ? (
              <div className="product-image-preview">
                <img src={member.photo_url} alt={member.name} />
                <button
                  type="button"
                  onClick={() => setRemoveOldImage(true)}
                >
                  <X size={15} /> Hapus Foto Lama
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

            {removeOldImage && !imagePreview && (
              <p>Foto lama akan dihapus dari data. Pilih foto baru jika diperlukan.</p>
            )}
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
            Pengurus dengan status Aktif akan ditampilkan pada halaman Tentang Kami.
          </span>
        </div>

        <div className="product-form-actions">
          <Link href="/admin/Structure" className="product-cancel-button">
            Batal
          </Link>

          <button type="submit" disabled={loading}>
            <Save size={16} />
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </section>
  );
}
