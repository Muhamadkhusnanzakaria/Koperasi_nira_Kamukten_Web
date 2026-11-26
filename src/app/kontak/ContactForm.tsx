
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Mail,
  MessageSquare,
  Pencil,
  Send,
  User,
  MessageCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const senderName = String(formData.get("name") || "").trim();
    const senderEmail = String(formData.get("email") || "").trim();
    const senderPhone = String(formData.get("whatsapp") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!senderName || !senderEmail || !senderPhone || !subject || !message) {
      setError("Mohon lengkapi seluruh formulir terlebih dahulu.");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();

      const { error: insertError } = await supabase
        .from("contact_messages")
        .insert({
          sender_name: senderName,
          sender_email: senderEmail,
          sender_phone: senderPhone,
          subject,
          message,
          status: "unread",
        });

      if (insertError) {
        throw insertError;
      }

      form.reset();
      setSuccess(
        "Terima kasih! Pesan Anda berhasil dikirim. Tim Koperasi Nira Kamukten akan memeriksanya."
      );
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);

      setError(
        "Maaf, pesan belum berhasil dikirim. Silakan coba kembali beberapa saat lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="contact-form" id="form-kontak" onSubmit={handleSubmit}>
      <label>
        <span>Nama Lengkap <b>*</b></span>
        <div className="contact-input-wrap">
          <User size={17} />
          <input
            required
            name="name"
            placeholder="Masukkan nama lengkap"
          />
        </div>
      </label>

      <label>
        <span>Email <b>*</b></span>
        <div className="contact-input-wrap">
          <Mail size={17} />
          <input
            required
            type="email"
            name="email"
            placeholder="Masukkan email aktif"
          />
        </div>
      </label>

      <label>
        <span>No. WhatsApp <b>*</b></span>
        <div className="contact-input-wrap">
          <MessageCircle size={17} />
          <input
            required
            type="tel"
            name="whatsapp"
            placeholder="Masukkan nomor WhatsApp"
          />
        </div>
      </label>

      <label>
        <span>Subjek <b>*</b></span>
        <div className="contact-input-wrap">
          <Pencil size={17} />
          <input
            required
            name="subject"
            placeholder="Contoh: Pemesanan Produk / Kerja Sama"
          />
        </div>
      </label>

      <label>
        <span>Pesan <b>*</b></span>
        <div className="contact-input-wrap contact-input-wrap--textarea">
          <MessageSquare size={17} />
          <textarea
            required
            name="message"
            rows={4}
            placeholder="Tulis pesan Anda di sini..."
          />
        </div>
      </label>

      <button type="submit" disabled={loading}>
        <Send size={17} />
        {loading ? "Mengirim Pesan..." : "Kirim Pesan"}
      </button>

      {success && (
        <p className="contact-form-notice" role="status">
          {success}
        </p>
      )}

      {error && (
        <p className="contact-form-notice" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
