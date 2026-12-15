import TranslatedContent from "@/components/TranslatedContent";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Handshake,
  Home,
  ChevronRight,
} from "lucide-react";
import ContactForm from "./ContactForm";
import ContactScrollReveal from "@/components/ContactScrollReavel";
import "./contact.css";



const contactInfo = [
  { icon: Phone, title: "Telepon", value: "0822 - 4360 - 7877" },
  { icon: Mail, title: "Email", value: "Elly@koperasinirakamukten.com" },
  { icon: MapPin, title: "Lokasi", value: "JALAN DESA, GUEMELEM KULON RT 1 RW 1,  SUSUKAN, BANJARNEGARA, JAWA TENGAH" },
  { icon: Clock3, title: "Jam Layanan", value: "Senin–Sabtu", detail: "09.00–15.00 WIB" },
];

const address = "Jalan Desa, Gumelem Kulon RT 1 RW 1, Susukan, Banjarnegara, Jawa Tengah, Indonesia";
const mapQuery = encodeURIComponent(address);

export default function KontakPage() {
  return (
    <TranslatedContent>
      <main className="contact-page">
      <section className="contact-hero">
        <Image
          src="/assets/hero/Expanding.png"
          alt="Produk olahan nira kelapa Koperasi Nira Kamukten"
          fill
          priority
          sizes="100vw"
          className="contact-hero__image"
        />
        <div className="contact-hero__shade" />
        <div className="contact-hero__inner">
          <nav className="contact-breadcrumb" aria-label="Breadcrumb">
            <Link href="/"><Home size={13} /> Beranda</Link>
            <ChevronRight size={13} />
            <strong>Kontak</strong>
          </nav>
          <div className="contact-hero__copy">
            <span className="contact-eyebrow"><i /> KONTAK KAMI</span>
            <h1>Hubungi<br />Koperasi<br />Nira Kamukten</h1>
            <p>Kami siap melayani pertanyaan, kerja sama, atau informasi lebih lanjut mengenai produk dan kegiatan koperasi.</p>
            <span className="contact-hero__line" />
          </div>
        </div>
      </section>

      <section className="contact-info-strip" aria-label="Informasi kontak koperasi">
        {contactInfo.map(({ icon: Icon, title, value, detail }) => (
          <div className="contact-info-item" key={title}>
            <span className="contact-info-item__icon"><Icon size={34} strokeWidth={1.7} /></span>
            <span className="contact-info-item__text">
              <strong>{title}</strong>
              <small>{value}</small>
              {detail && <small>{detail}</small>}
            </span>
          </div>
        ))}
      </section>

      <section className="contact-main">
        <div className="contact-form-card">
          <span className="contact-eyebrow contact-eyebrow--dark"><i /> KIRIM PESAN</span>
          <h2>Sampaikan Pertanyaan<br />atau Permintaan Anda</h2>
          <p className="contact-form-card__intro">Gunakan formulir berikut untuk menyampaikan pertanyaan atau kebutuhan Anda kepada koperasi.</p>
          <ContactForm />
        </div>

        <div className="contact-location">
          <div className="contact-location__heading">
            <span className="contact-eyebrow contact-eyebrow--dark"><i /> INFORMASI KOPERASI</span>
            <h2>Alamat dan Lokasi</h2>
            <p>Kunjungi kantor Koperasi Nira Kamukten di wilayah Susukan, Banjarnegara.</p>
          </div>
          <div className="contact-building">
            <Image
              src="/assets/hero/FotoGedung.png"
              alt="Gedung Koperasi Nira Kamukten"
              fill
              sizes="(max-width: 800px) 100vw, 45vw"
            />
          </div>
          <div className="contact-address">
            <MapPin size={25} />
            <div>
              <strong>Koperasi Nira Kamukten</strong>
              <p>{address.replace(", Indonesia", "")}</p>
            </div>
          </div>
          <div className="contact-map">
            <iframe
              title="Peta lokasi Koperasi Nira Kamukten"
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">
              <MapPin size={16} /> Lihat di Google Maps <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>

      <section className="contact-partnership">
        <Image src="/assets/banners/partnership.jpg" alt="" fill sizes="100vw" />
        <div className="contact-partnership__overlay" />
        <div className="contact-partnership__icon"><Handshake size={48} strokeWidth={1.5} /></div>
        <div className="contact-partnership__copy">
          <h2>Tertarik Bekerja Sama?</h2>
          <p>Kami terbuka untuk kerja sama kemitraan, distribusi produk, maupun pengembangan program bersama.</p>
        </div>
        <Link href="/kontak#form-kontak">Ajukan Kerja Sama <ArrowRight size={17} /></Link>
      </section>
      <ContactScrollReveal />
    </main>
      </TranslatedContent>
  );
}
