
import { Suspense } from "react";
import { connection } from "next/server";
import AnnouncementEditForm from "./AnnouncementEditForm";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function EditAnnouncementContent({ params }: PageProps) {
  await connection();

  const { id } = await params;

  return (
    <main className="admin-content">
      <section className="admin-welcome">
        <div>
          <span className="admin-welcome__date">
            MANAJEMEN INFORMASI
          </span>
          <h2>Edit Pengumuman</h2>
          <p>Perbarui informasi pengumuman Koperasi Nira Kamukten.</p>
        </div>
      </section>

      <AnnouncementEditForm announcementId={id} />
    </main>
  );
}

export default function EditAnnouncementPage(props: PageProps) {
  return (
    <Suspense fallback={<div className="admin-content">Memuat halaman...</div>}>
      <EditAnnouncementContent params={props.params} />
    </Suspense>
  );
}
