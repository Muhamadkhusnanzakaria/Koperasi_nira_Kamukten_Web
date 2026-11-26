import Image from "next/image";
import Link from "next/link";
import GalleryCarousel from "./GalleryCarousel";
import TranslatedContent from "@/components/TranslatedContent";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  Users,
  ShieldCheck,
  Gift,
  Wrench,
  Sprout,
  HeartHandshake,
  GraduationCap,
  HardHat,
  HandHeart,
} from "lucide-react";

const milestones = [
  {
    year: "2012",
    title: "Koperasi dirintis",
    description:
      "Awal perjalanan organisasi petani untuk memperkuat posisi dan kesejahteraan petani gula kelapa.",
    icon: CalendarDays,
  },
  {
    year: "2013",
    title: "Berbadan hukum",
    description:
      "Koperasi memperoleh status badan hukum sebagai landasan pengelolaan organisasi.",
    icon: FileText,
  },
];

const programs = [
  { title: "BPJS Ketenagakerjaan", icon: ShieldCheck },
  { title: "Tabungan Hari Raya", icon: Gift },
  { title: "Subsidi Peralatan", icon: Wrench },
  { title: "Penanaman Kelapa Genjah", icon: Sprout },
  { title: "Dana Sosial dan Pendidikan", icon: GraduationCap },
  { title: "Perlengkapan Keselamatan Kerja", icon: HardHat },
  { title: "Dapur Sehat", icon: HeartHandshake },
  { title: "Doorprize Anggota", icon: HandHeart },
];

export default function TentangKamiPage() {
  return (
    <TranslatedContent>
      <main className={"about-page"}>
      <section className={"about-page__hero"} style={{ position: "relative" }}>
        <Image
          src="/assets/about/about-hero.jpg"
          alt="Anggota dan pengurus Koperasi Nira Kamukten"
          fill
          priority
          sizes="100vw"
          className={"about-page__heroImage"}
        />
        <div className={"about-page__heroShade"} />
        <div className={"about-page__heroContent"}>
          <div className={"about-page__eyebrow"}><span /> PROFIL KOPERASI</div>
          <h1>Mengenal Koperasi Nira Kamukten</h1>
          <p>
            Bertumbuh bersama petani gula kelapa untuk membangun kemandirian,
            kesejahteraan, dan usaha yang berkelanjutan.
          </p>
          <div className={"about-page__breadcrumb"}>
            <Link href="/">Beranda</Link>
            <span>/</span>
            <strong>Tentang Kami</strong>
          </div>
        </div>
      </section>

      <section className={"about-page__intro"}>
        <div className={"about-page__introImage"} style={{ position: "relative" }}>
          <Image
            src="/assets/about/about-profile.jpg"
            alt="Kegiatan bersama anggota Koperasi Nira Kamukten"
            fill
            sizes="(max-width: 760px) 100vw, 46vw"
          />
          <div className={"about-page__imageNote"}>
            <span className={"about-page__noteMark"}>N</span>
            <span>
              <strong>Berangkat dari petani</strong>
              <small>Bergerak bersama anggota</small>
            </span>
          </div>
        </div>
        <div className={"about-page__introText"}>
          <div className={"about-page__eyebrowDark"}><span /> TENTANG KAMI</div>
          <h2>Koperasi Petani Gula Kelapa dari Banjarnegara</h2>
          <p>
            Koperasi Nira Kamukten merupakan organisasi petani gula kelapa yang
            berupaya mengelola potensi lokal secara berkelanjutan. Koperasi
            menjadi ruang bagi petani untuk memperkuat organisasi, meningkatkan
            nilai hasil usaha, serta membangun kerja sama dengan berbagai pihak.
          </p>
          <p>
            Melalui pengembangan pertanian organik, penguatan akses terhadap
            produk pertanian, dan jaringan kerja sama, koperasi mendorong
            kemandirian petani sekaligus menjaga sumber daya alam.
          </p>
          <div className={"about-page__factRow"}>
            <div><strong>3</strong><span>Kecamatan wilayah anggota</span></div>
            <div><strong>2012</strong><span>Mulai dirintis</span></div>
          </div>
        </div>
      </section>

      <section className={"about-page__journey"}>
        <div className={"about-page__sectionHeading"}>
          <div className={"about-page__eyebrowDark"}><span /> PERJALANAN KAMI</div>
          <h2>Tumbuh dan bergerak bersama petani</h2>
          <p>Perjalanan Koperasi Nira Kamukten dimulai dari penguatan organisasi petani.</p>
        </div>
        <div className={"about-page__timeline"}>
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <article className={"about-page__milestone"} key={item.year}>
                <div className={"about-page__milestoneIcon"}><Icon size={25} /></div>
                <span className={"about-page__year"}>{item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className={"about-page__visionMission"}>
        <div className={"about-page__vmImage"} style={{ position: "relative" }}>
          <Image
            src="/assets/about/about-planting.jpg"
            alt="Kegiatan penanaman kelapa bersama petani"
            fill
            sizes="(max-width: 760px) 100vw, 45vw"
          />
        </div>
        <div className={"about-page__vmContent"}>
          <div className={"about-page__eyebrow"}><span /> ARAH DAN TUJUAN</div>
          <h2>Bergerak dengan visi yang sama</h2>
          <div className={"about-page__visionCard"}>
            <span>VISI KAMI</span>
            <p>
              “Mewujudkan kemandirian dan kedaulatan petani melalui akses dan
              kontrol terhadap sumber daya alam.”
            </p>
          </div>
          <div className={"about-page__missionBlock"}>
            <span>MISI KAMI</span>
            <ul>
              <li>Membangun organisasi petani yang kuat.</li>
              <li>Mengembangkan pertanian organik untuk menjaga sumber daya dan menghasilkan pangan sehat.</li>
              <li>Mengembangkan akses dan kontrol terhadap produk pertanian.</li>
              <li>Mengembangkan sistem informasi dan jaringan kerja sama dengan pihak yang sejalan.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className={"about-page__programSection"}>
        <div className={"about-page__sectionHeading"}>
          <div className={"about-page__eyebrowDark"}><span /> PROGRAM ANGGOTA</div>
          <h2>Manfaat dan dukungan untuk anggota</h2>
          <p>
            Program koperasi diarahkan untuk mendukung perlindungan, kesejahteraan,
            kapasitas, dan kehidupan sosial anggota.
          </p>
        </div>
        <div className={"about-page__programGrid"}>
          {programs.map((item) => {
            const Icon = item.icon;
            return (
              <article className={"about-page__programCard"} key={item.title}>
                <div><Icon size={29} strokeWidth={1.8} /></div>
                <h3>{item.title}</h3>
              </article>
            );
          })}
        </div>
      </section>



      <section className={"about-page__gallerySection"}>
        <div className={"about-page__sectionHeading"}>
          <div className={"about-page__eyebrowDark"}><span /> DOKUMENTASI KOPERASI</div>
          <h2>Jejak Perjalanan dan Kolaborasi Kami</h2>
          <p>Merekam kegiatan anggota, kunjungan mitra, buyer internasional, serta partisipasi dalam expo dan pameran.</p>
        </div>
        <GalleryCarousel />
        <div className={"about-page__galleryMore"}>
          <div><strong>Lebih banyak cerita dari Koperasi Nira Kamukten</strong><span>Jelajahi dokumentasi kegiatan dan kolaborasi kami.</span></div>
          <Link href="/galeri" className={"about-page__galleryButton"}>Lihat Semua Galeri <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className={"about-page__closing"}>
        <div className={"about-page__closingImage"} style={{ position: "absolute", inset: 0 }}>
          <Image
            src="/assets/about/Lembah Tropis Saat Matahari Terbenam.png"
            alt="Pertemuan anggota Koperasi Nira Kamukten"
            fill
            sizes="100vw"
          />
          <div />
        </div>
        <div className={"about-page__closingContent"}>
          <div>
            <div className={"about-page__eyebrow"}><span /> BERSAMA MEMBANGUN</div>
            <h2>Petani kuat, masa depan berkelanjutan.</h2>
            <p>Mari mengenal lebih jauh produk dan peluang kerja sama bersama Koperasi Nira Kamukten.</p>
          </div>
          <Link href="/kontak" className={"about-page__closingButton"}>
            Hubungi Kami <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
      </TranslatedContent>
  );
}
