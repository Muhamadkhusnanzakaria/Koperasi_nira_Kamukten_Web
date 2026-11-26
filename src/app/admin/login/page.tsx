
import type { Metadata } from "next";
import { Suspense, use } from "react";
import LoginForm from "./LoginForm";
import "./login.css";

export const metadata: Metadata = {
  title: "Login Admin | Koperasi Nira Kamukten",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{
    error?: string;
    next?: string;
  }>;
};

function LoginContent({ searchParams }: Props) {
  const params = use(searchParams);

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand">
          <span className="admin-login-mark">✕</span>
          <div>
            <strong>
              KOPERASI<br />
              NIRA KAMUKTEN
            </strong>
            <small>ADMIN PANEL</small>
          </div>
        </div>

        <span className="admin-login-eyebrow">
          SELAMAT DATANG KEMBALI
        </span>

        <h1>Masuk ke Admin</h1>

        <p className="admin-login-description">
          Masuk untuk mengelola konten website Koperasi Nira Kamukten.
        </p>

        {params.error === "unauthorized" && (
          <div className="admin-login-alert" role="alert">
            Akun ini belum memiliki akses Admin.
          </div>
        )}

        <LoginForm nextPath={params.next} />

        <p className="admin-login-foot">
          Akses terbatas untuk pengelola koperasi.
        </p>
      </section>
    </main>
  );
}

export default function AdminLoginPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main className="admin-login-page">
          <section className="admin-login-card">
            <p>Memuat halaman login...</p>
          </section>
        </main>
      }
    >
      <LoginContent searchParams={props.searchParams} />
    </Suspense>
  );
}
