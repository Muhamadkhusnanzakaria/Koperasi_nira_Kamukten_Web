"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { galleryItems } from "../galeri/gallery-data";
const featured = ["buyer-01.jpg","expo-01.jpg","rapat-01.jpg","pelatihan-01.jpg","tanam-01.jpg"].map((file) => galleryItems.find((x) => x.src.endsWith(file))).filter((x): x is (typeof galleryItems)[number] => Boolean(x));
export default function GalleryCarousel() {
 const [active,setActive]=useState(0); const [paused,setPaused]=useState(false);
 useEffect(()=>{ if(paused)return; const timer=window.setInterval(()=>setActive(v=>(v+1)%featured.length),4500); return()=>window.clearInterval(timer); },[paused]);
 const move=(d:number)=>setActive(v=>(v+d+featured.length)%featured.length); const item=featured[active];
 return <div className="about-page__carousel" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} aria-roledescription="carousel" aria-label="Dokumentasi koperasi">
  <Link href="/galeri" className="about-page__carouselImage" aria-label="Buka seluruh galeri">
   <Image key={item.src} src={item.src} alt={item.alt} fill priority={active===0} sizes="(max-width:760px) 92vw,1100px" />
   <span className="about-page__carouselTag">{item.category}</span><span className="about-page__carouselCaption">{item.title}</span>
  </Link>
  <div className="about-page__carouselControls"><div className="about-page__carouselDots">{featured.map((x,i)=><button key={x.src} type="button" className={i===active?'is-active':''} onClick={()=>setActive(i)} aria-label={`Tampilkan foto ${i+1}`} aria-pressed={i===active}/>)}</div>
   <span className="about-page__carouselCount">{String(active+1).padStart(2,'0')} / {String(featured.length).padStart(2,'0')}</span>
   <div className="about-page__carouselArrows"><button type="button" onClick={()=>move(-1)} aria-label="Foto sebelumnya"><ArrowLeft size={18}/></button><button type="button" onClick={()=>move(1)} aria-label="Foto berikutnya"><ArrowRight size={18}/></button></div>
  </div>
 </div>;
}
