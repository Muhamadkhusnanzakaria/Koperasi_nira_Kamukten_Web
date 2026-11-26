
import AnnouncementForm from "./AnnouncementForm";

export default function NewAnnouncementPage() {
  return (
    <main className="admin-content">
      <section className="admin-welcome">
        <div>
          <span className="admin-welcome__date">
            MANAJEMEN INFORMASI
          </span>
          <h2>Tambah Pengumuman</h2>
          <p>Buat pengumuman baru untuk Koperasi Nira Kamukten.</p>
        </div>
      </section>

      <AnnouncementForm />

      <footer className="admin-footer">
        <span>© 2026 Koperasi Nira Kamukten</span>
        <span>Admin CMS · Tambah Pengumuman</span>
      </footer>
    </main>
  );
}
