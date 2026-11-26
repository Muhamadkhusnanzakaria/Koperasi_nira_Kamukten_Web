"use client";
import TranslatedContent from "@/components/TranslatedContent";
import Image from "next/image"; 
import Link from "next/link"; 
import {useMemo,useState} from "react"; 
import {ArrowLeft,ArrowRight,X} from "lucide-react"; 
import {galleryCategories,galleryItems} from "./gallery-data";
export default function GaleriPage(){ 
      const [category,setCategory]=useState('Semua'); 
      const [selected,setSelected]=useState<number|null>(null); 
      const filtered=
      useMemo(()=>category==='Semua'?galleryItems:
      galleryItems.filter(
            x=>x.category===category),[category]); 
      const item=selected===null?null:filtered[selected]; 
      const move=(d:number)=>{if(selected!==null)setSelected((selected+d+filtered.length)%filtered.length)};
return <TranslatedContent>
      <main className="gallery-page">
            <section className="gallery-page__hero">
                  <div className="gallery-page__heroInner">
                        <div className="gallery-page__eyebrow">DOKUMENTASI KOPERASI</div>
                        <h1>Galeri Kegiatan<br/>
                        <em>Koperasi Nira Kamukten</em>
                        </h1>
                        <p>Melihat lebih dekat kegiatan anggota, program pemberdayaan, kunjungan mitra, dan partisipasi dalam expo.</p>
                        <div className="gallery-page__crumb">
                              <Link href="/">Beranda</Link>
                              <span>/</span>
                              <Link href="/tentang-kami">Tentang Kami</Link>
                              <span>/</span>
                              <strong>Galeri</strong></div></div>
                              </section>
<section className="gallery-page__content">
      <div className="gallery-page__intro">
            <div>
                  <span className="gallery-page__eyebrow">ARSIP FOTO</span>
                  <h2>Perjalanan dalam dokumentasi</h2>
                  </div><p>{filtered.length} foto dokumentasi</p></div>
<div className="gallery-page__filters">{galleryCategories.map(x=>
      <button key={x} type="button" 
      className={category===x?'active':''} 
      onClick={()=>{setCategory(x);setSelected(null)}}>{x}</button>)}
      </div>
<div className="gallery-page__grid">
      {filtered.map((x,i)=><button className="gallery-page__card" 
      key={x.src} type="button" onClick={()=>setSelected(i)}><span className="gallery-page__photo">
            <Image src={x.src} alt={x.alt} fill sizes="(max-width:650px) 100vw,(max-width:1000px) 50vw,33vw"/>
            </span><span className="gallery-page__cardText"><small>{x.category}</small>
            <strong>{x.title}</strong></span></button>)}</div></section>
{item&&
<div className="gallery-page__lightbox" role="dialog" aria-modal="true" aria-label="Foto dokumentasi" onClick={()=>setSelected(null)}><button className="gallery-page__close" onClick={()=>setSelected(null)} aria-label="Tutup"><X/></button><button className="gallery-page__lightboxArrow" onClick={e=>{e.stopPropagation();move(-1)}} aria-label="Foto sebelumnya"><ArrowLeft/></button><div className="gallery-page__lightboxContent" onClick={e=>e.stopPropagation()}><div className="gallery-page__lightboxImage"><Image src={item.src} alt={item.alt} fill sizes="90vw"/></div><div className="gallery-page__lightboxCaption"><span>{item.category}</span><strong>{item.title}</strong></div></div><button className="gallery-page__lightboxArrow" onClick={e=>{e.stopPropagation();move(1)}} aria-label="Foto berikutnya"><ArrowRight/></button></div>}
</main>
      </TranslatedContent>}
