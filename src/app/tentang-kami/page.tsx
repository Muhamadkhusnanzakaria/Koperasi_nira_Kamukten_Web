"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Users, UserRound } from "lucide-react";
import GalleryCarousel from "./GalleryCarousel";
import AboutScrollReveal from "@/components/AboutScrollReveal";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  ShieldCheck,
  Gift,
  Wrench,
  Sprout,
  HeartHandshake,
  GraduationCap,
  HardHat,
  HandHeart,
} from "lucide-react";

type BoardMember = {
  id: string;
  name: string;
  position: string;
  photo_url: string | null;
  period: string | null;
  sort_order: number;
  is_active: boolean;
};

export default function TentangKamiPage() {
  const { language, isLanguageReady } = useLanguage();
  const isEnglish = language === "en";

  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
  const [boardLoading, setBoardLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadBoardMembers() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("board_members")
        .select("id, name, position, photo_url, period, sort_order, is_active")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (!active) return;

      if (error) {
        console.error("Gagal memuat pengurus:", error.message);
      } else {
        setBoardMembers((data ?? []) as BoardMember[]);
      }

      setBoardLoading(false);
    }

    loadBoardMembers();

    return () => {
      active = false;
    };
  }, []);

  const milestones = [
    {
      year: "2012",
      title: isEnglish ? "Cooperative founded" : "Koperasi dirintis",
      description: isEnglish
        ? "The beginning of a farmers' organization journey to strengthen the position and welfare of coconut sugar farmers."
        : "Awal perjalanan organisasi petani untuk memperkuat posisi dan kesejahteraan petani gula kelapa.",
      icon: CalendarDays,
    },
    {
      year: "2013",
      title: isEnglish ? "Legal entity established" : "Berbadan hukum",
      description: isEnglish
        ? "The cooperative obtained legal entity status as the foundation for organizational management."
        : "Koperasi memperoleh status badan hukum sebagai landasan pengelolaan organisasi.",
      icon: FileText,
    },
  ];

  const programs = [
    {
      title: isEnglish ? "Employment Social Security" : "BPJS Ketenagakerjaan",
      icon: ShieldCheck,
    },
    { title: isEnglish ? "Holiday Savings" : "Tabungan Hari Raya", icon: Gift },
    {
      title: isEnglish ? "Equipment Subsidies" : "Subsidi Peralatan",
      icon: Wrench,
    },
    {
      title: isEnglish ? "Dwarf Coconut Planting" : "Penanaman Kelapa Genjah",
      icon: Sprout,
    },
    {
      title: isEnglish
        ? "Social and Education Funds"
        : "Dana Sosial dan Pendidikan",
      icon: GraduationCap,
    },
    {
      title: isEnglish
        ? "Work Safety Equipment"
        : "Perlengkapan Keselamatan Kerja",
      icon: HardHat,
    },
    {
      title: isEnglish ? "Healthy Kitchen Program" : "Dapur Sehat",
      icon: HeartHandshake,
    },
    {
      title: isEnglish ? "Member Prize Draw" : "Doorprize Anggota",
      icon: HandHeart,
    },
  ];

  if (!isLanguageReady) {
    return <main className="about-page" />;
  }

  return (
    <main className="about-page">
      <section className="about-page__hero" style={{ position: "relative" }}>
        <Image
          src="/assets/about/about-hero.jpg"
          alt={
            isEnglish
              ? "Members and management of Koperasi Nira Kamukten"
              : "Anggota dan pengurus Koperasi Nira Kamukten"
          }
          fill
          priority
          sizes="100vw"
          className="about-page__heroImage"
        />
        <div className="about-page__heroShade" />
        <div className="about-page__heroContent">
          <div className="about-page__eyebrow">
            <span /> {isEnglish ? "COOPERATIVE PROFILE" : "PROFIL KOPERASI"}
          </div>
          <h1>
            {isEnglish
              ? "Discover Koperasi Nira Kamukten"
              : "Mengenal Koperasi Nira Kamukten"}
          </h1>
          <p>
            {isEnglish
              ? "Growing together with coconut sugar farmers to build independence, prosperity, and sustainable businesses."
              : "Bertumbuh bersama petani gula kelapa untuk membangun kemandirian, kesejahteraan, dan usaha yang berkelanjutan."}
          </p>
          <div className="about-page__breadcrumb">
            <Link href="/">{isEnglish ? "Home" : "Beranda"}</Link>
            <span>/</span>
            <strong>{isEnglish ? "About Us" : "Tentang Kami"}</strong>
          </div>
        </div>
      </section>

      <section className="about-page__intro">
        <div
          className="about-page__introImage"
          style={{ position: "relative" }}
        >
          <Image
            src="/assets/about/about-profile.jpg"
            alt={
              isEnglish
                ? "Activities with Koperasi Nira Kamukten members"
                : "Kegiatan bersama anggota Koperasi Nira Kamukten"
            }
            fill
            sizes="(max-width: 760px) 100vw, 46vw"
          />
          <div className="about-page__imageNote">
            <span className="about-page__noteMark">N</span>
            <span>
              <strong>
                {isEnglish ? "Rooted in farmers" : "Berangkat dari petani"}
              </strong>
              <small>
                {isEnglish
                  ? "Moving forward together with members"
                  : "Bergerak bersama anggota"}
              </small>
            </span>
          </div>
        </div>
        <div className="about-page__introText">
          <div className="about-page__eyebrowDark">
            <span /> {isEnglish ? "ABOUT US" : "TENTANG KAMI"}
          </div>
          <h2>
            {isEnglish
              ? "Banjarnegara Coconut Sugar Farmers' Cooperative"
              : "Koperasi Petani Gula Kelapa dari Banjarnegara"}
          </h2>
          <p>
            {isEnglish
              ? "Koperasi Nira Kamukten is an organization of coconut sugar farmers committed to managing local potential sustainably. The cooperative provides a space for farmers to strengthen their organization, increase the value of their products, and build partnerships with various stakeholders."
              : "Koperasi Nira Kamukten merupakan organisasi petani gula kelapa yang berupaya mengelola potensi lokal secara berkelanjutan. Koperasi menjadi ruang bagi petani untuk memperkuat organisasi, meningkatkan nilai hasil usaha, serta membangun kerja sama dengan berbagai pihak."}
          </p>
          <p>
            {isEnglish
              ? "Through the development of organic farming, stronger access to agricultural products, and partnership networks, the cooperative encourages farmer independence while protecting natural resources."
              : "Melalui pengembangan pertanian organik, penguatan akses terhadap produk pertanian, dan jaringan kerja sama, koperasi mendorong kemandirian petani sekaligus menjaga sumber daya alam."}
          </p>
          <div className="about-page__factRow">
            <div>
              <strong>3</strong>
              <span>
                {isEnglish ? "Member districts" : "Kecamatan wilayah anggota"}
              </span>
            </div>
            <div>
              <strong>2012</strong>
              <span>{isEnglish ? "Established" : "Mulai dirintis"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="about-page__journey">
        <div className="about-page__sectionHeading">
          <div className="about-page__eyebrowDark">
            <span /> {isEnglish ? "OUR JOURNEY" : "PERJALANAN KAMI"}
          </div>
          <h2>
            {isEnglish
              ? "Growing and moving forward with farmers"
              : "Tumbuh dan bergerak bersama petani"}
          </h2>
          <p>
            {isEnglish
              ? "The journey of Koperasi Nira Kamukten began by strengthening the farmers' organization."
              : "Perjalanan Koperasi Nira Kamukten dimulai dari penguatan organisasi petani."}
          </p>
        </div>
        <div className="about-page__timeline">
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <article className="about-page__milestone" key={item.year}>
                <div className="about-page__milestoneIcon">
                  <Icon size={25} />
                </div>
                <span className="about-page__year">{item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-page__visionMission">
        <div className="about-page__vmImage" style={{ position: "relative" }}>
          <Image
            src="/assets/about/about-planting.jpg"
            alt={
              isEnglish
                ? "Coconut planting activities with farmers"
                : "Kegiatan penanaman kelapa bersama petani"
            }
            fill
            sizes="(max-width: 760px) 100vw, 45vw"
          />
        </div>
        <div className="about-page__vmContent">
          <div className="about-page__eyebrow">
            <span /> {isEnglish ? "DIRECTION AND PURPOSE" : "ARAH DAN TUJUAN"}
          </div>
          <h2>
            {isEnglish
              ? "Moving forward with a shared vision"
              : "Bergerak dengan visi yang sama"}
          </h2>
          <div className="about-page__visionCard">
            <span>{isEnglish ? "OUR VISION" : "VISI KAMI"}</span>
            <p>
              {isEnglish
                ? "To achieve farmers' independence and sovereignty through access to and control over natural resources."
                : "“Mewujudkan kemandirian dan kedaulatan petani melalui akses dan kontrol terhadap sumber daya alam.”"}
            </p>
          </div>
          <div className="about-page__missionBlock">
            <span>{isEnglish ? "OUR MISSION" : "MISI KAMI"}</span>
            <ul>
              <li>
                {isEnglish
                  ? "Build a strong farmers' organization."
                  : "Membangun organisasi petani yang kuat."}
              </li>
              <li>
                {isEnglish
                  ? "Develop organic farming to protect resources and produce healthy food."
                  : "Mengembangkan pertanian organik untuk menjaga sumber daya dan menghasilkan pangan sehat."}
              </li>
              <li>
                {isEnglish
                  ? "Develop access to and control over agricultural products."
                  : "Mengembangkan akses dan kontrol terhadap produk pertanian."}
              </li>
              <li>
                {isEnglish
                  ? "Develop information systems and partnership networks with like-minded organizations."
                  : "Mengembangkan sistem informasi dan jaringan kerja sama dengan pihak yang sejalan."}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="about-page__board">
        <div className="about-page__sectionHeading">
          <div className="about-page__eyebrowDark">
            <span />
            {isEnglish ? "OUR LEADERSHIP" : "STRUKTUR KEPENGURUSAN"}
          </div>

          <h2>
            {isEnglish ? "Organizational Structure" : "Struktur Pengurus Kami"}
          </h2>

          <p>
            {isEnglish
              ? "Meet the people behind Koperasi Nira Kamukten."
              : "Mengenal para pengurus yang menjalankan Koperasi Nira Kamukten."}
          </p>
        </div>

        {boardLoading ? (
          <p className="about-page__boardFeedback">
            {isEnglish ? "Loading board members..." : "Memuat data pengurus..."}
          </p>
        ) : boardMembers.length > 0 ? (
          (() => {
            const chair = boardMembers.filter(
              (m) => m.position.trim().toLowerCase() === "ketua",
            );

            const core = boardMembers.filter((m) =>
              ["sekretaris", "bendahara"].some((role) =>
                m.position.toLowerCase().includes(role),
              ),
            );

            const coreIds = new Set([...chair, ...core].map((m) => m.id));
            const others = boardMembers.filter((m) => !coreIds.has(m.id));

            const renderMembers = (members: BoardMember[]) =>
              members.map((member) => (
                <article className="about-page__boardCard" key={member.id}>
                  <div className="about-page__boardPhoto">
                    {member.photo_url ? (
                      <img src={member.photo_url} alt={member.name} />
                    ) : (
                      <UserRound size={42} strokeWidth={1.4} />
                    )}
                  </div>

                  <div className="about-page__boardInfo">
                    <h3>{member.name}</h3>
                    <p>{member.position}</p>
                    {member.period && <span>{member.period}</span>}
                  </div>
                </article>
              ));

            return (
              <div className="about-page__boardStructure">
                {chair.length > 0 && (
                  <div className="about-page__boardChair">
                    {renderMembers(chair)}
                  </div>
                )}

                {core.length > 0 && (
                  <div className="about-page__boardCore">
                    {renderMembers(core)}
                  </div>
                )}

                {others.length > 0 && (
                  <div className="about-page__boardOthers">
                    {renderMembers(others)}
                  </div>
                )}
              </div>
            );
          })()
        ) : (
          <p className="about-page__boardFeedback">
            {isEnglish
              ? "No active board members available."
              : "Belum ada data pengurus aktif."}
          </p>
        )}
      </section>

      <section className="about-page__programSection">
        <div className="about-page__sectionHeading">
          <div className="about-page__eyebrowDark">
            <span /> {isEnglish ? "MEMBER PROGRAMS" : "PROGRAM ANGGOTA"}
          </div>
          <h2>
            {isEnglish
              ? "Benefits and support for members"
              : "Manfaat dan dukungan untuk anggota"}
          </h2>
          <p>
            {isEnglish
              ? "Cooperative programs are designed to support members' protection, welfare, capacity, and social well-being."
              : "Program koperasi diarahkan untuk mendukung perlindungan, kesejahteraan, kapasitas, dan kehidupan sosial anggota."}
          </p>
        </div>
        <div className="about-page__programGrid">
          {programs.map((item) => {
            const Icon = item.icon;
            return (
              <article className="about-page__programCard" key={item.title}>
                <div>
                  <Icon size={29} strokeWidth={1.8} />
                </div>
                <h3>{item.title}</h3>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-page__gallerySection">
        <div className="about-page__sectionHeading">
          <div className="about-page__eyebrowDark">
            <span />{" "}
            {isEnglish ? "COOPERATIVE DOCUMENTATION" : "DOKUMENTASI KOPERASI"}
          </div>
          <h2>
            {isEnglish
              ? "Our Journey and Collaborations"
              : "Jejak Perjalanan dan Kolaborasi Kami"}
          </h2>
          <p>
            {isEnglish
              ? "A record of member activities, partner visits, international buyers, and participation in expos and exhibitions."
              : "Merekam kegiatan anggota, kunjungan mitra, buyer internasional, serta partisipasi dalam expo dan pameran."}
          </p>
        </div>
        <GalleryCarousel />
        <div className="about-page__galleryMore">
          <div>
            <strong>
              {isEnglish
                ? "More stories from Koperasi Nira Kamukten"
                : "Lebih banyak cerita dari Koperasi Nira Kamukten"}
            </strong>
            <span>
              {isEnglish
                ? "Explore our activity and collaboration documentation."
                : "Jelajahi dokumentasi kegiatan dan kolaborasi kami."}
            </span>
          </div>
          <Link href="/galeri" className="about-page__galleryButton">
            {isEnglish ? "View All Gallery" : "Lihat Semua Galeri"}{" "}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="about-page__closing">
        <div
          className="about-page__closingImage"
          style={{ position: "absolute", inset: 0 }}
        >
          <Image
            src="/assets/about/Lembah Tropis Saat Matahari Terbenam.png"
            alt={
              isEnglish
                ? "Koperasi Nira Kamukten members meeting"
                : "Pertemuan anggota Koperasi Nira Kamukten"
            }
            fill
            sizes="100vw"
          />
          <div />
        </div>
        <div className="about-page__closingContent">
          <div>
            <div className="about-page__eyebrow">
              <span /> {isEnglish ? "BUILDING TOGETHER" : "BERSAMA MEMBANGUN"}
            </div>
            <h2>
              {isEnglish
                ? "Strong farmers, a sustainable future."
                : "Petani kuat, masa depan berkelanjutan."}
            </h2>
            <p>
              {isEnglish
                ? "Discover our products and partnership opportunities with Koperasi Nira Kamukten."
                : "Mari mengenal lebih jauh produk dan peluang kerja sama bersama Koperasi Nira Kamukten."}
            </p>
          </div>
          <Link href="/kontak" className="about-page__closingButton">
            {isEnglish ? "Contact Us" : "Hubungi Kami"} <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <AboutScrollReveal />
    </main>
  );
}
