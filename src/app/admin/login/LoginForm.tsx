"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(), password,
    });
    if (signInError) {
      setError("Email atau password tidak sesuai. Silakan periksa kembali.");
      setLoading(false);
      return;
    }
    router.replace(
      nextPath && nextPath.startsWith("/admin/") && nextPath !== "/admin/login"
        ? nextPath : "/admin/dashboard"
    );
    router.refresh();
  }

  return (
    <form className="admin-login-form" onSubmit={handleSubmit}>
      <label htmlFor="admin-email">Email</label>
      <div className="admin-login-input">
        <Mail size={18} />
        <input id="admin-email" type="email" autoComplete="username" placeholder="nama@email.com"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <label htmlFor="admin-password">Password</label>
      <div className="admin-login-input">
        <LockKeyhole size={18} />
        <input id="admin-password" type={showPassword ? "text" : "password"}
          autoComplete="current-password" placeholder="Masukkan password"
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="button" className="admin-login-show-password"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}>
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="admin-login-error" role="alert">{error}</p>}
      <button className="admin-login-submit" type="submit" disabled={loading}>
        {loading ? <><LoaderCircle className="admin-login-spinner" size={18} /> Memproses...</> : "Masuk ke Dashboard"}
      </button>
    </form>
  );
}
