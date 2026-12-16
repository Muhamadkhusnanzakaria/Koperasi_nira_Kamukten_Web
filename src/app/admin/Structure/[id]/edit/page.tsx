
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import StructureEditForm from "./structureEditForm";

import "../../../admin.css";
import "../../structure.css";
import "../../new/structureForm.css";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditStructurePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: member, error } = await supabase
    .from("board_members")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !member) {
    redirect("/admin/Structure");
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link href="/admin/dashboard" className="admin-brand">
          <span className="admin-brand__mark">✕</span>
          <span className="admin-brand__text">
            <strong>KOPERASI<br />NIRA KAMUKTEN</strong>
            <small>ADMIN PANEL</small>
          </span>
        </Link>

        <div className="admin-sidebar__label">MENU UTAMA</div>

        <nav className="admin-nav">
          <Link href="/admin/Structure" className="admin-nav__item is-active">
            <Users size={19} />
            <span>Struktur Kepengurusan</span>
          </Link>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__title">
            <span>ADMINISTRATOR / MANAJEMEN KONTEN</span>
            <h1>Edit Pengurus</h1>
          </div>
        </header>

        <main className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="admin-welcome__date">
                MANAJEMEN KEPENGURUSAN
              </span>
              <h2>Edit Data Pengurus</h2>
              <p>Perbarui informasi anggota pengurus koperasi.</p>
            </div>
          </section>

          <StructureEditForm member={member} />

          <footer className="admin-footer">
            <span>© 2026 Koperasi Nira Kamukten</span>
            <span>Admin CMS · Struktur Kepengurusan</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
