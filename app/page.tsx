"use client";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { BookOpen, CalendarDays, Check, CircleCheck, ClipboardList, GraduationCap, Info, LockKeyhole, MapPin, PencilLine, Plus, School, X } from "lucide-react";
import { grades, readApplication } from "../lib/application";
const faqs = [
  ["Kimler başvurabilir?", "Bursluluk deneme sınavına 9, 10 ve 11. sınıfta okuyan öğrenciler başvurabilir."],
  ["Sınav tarihi ve saati belli mi?", "Sınav tarihi ve oturum saatleri henüz açıklanmadı."],
  ["Başvurumun kaydedildiğini nasıl anlarım?", "Formu gönderdiğinizde ekranda “Başvurunuz alındı” mesajını görürsünüz."]
];
function Brand(){return <a className="brand" href="#" aria-label="Anka Derslik ana sayfası"><img src="/favicon.svg" alt="" width="43" height="43"/><span>anka<span className="lightBrand">derslik</span></span></a>}
export default function Home(){
 const modal=useRef<HTMLDialogElement>(null);
 const [doc,setDoc]=useState<"faq"|"about">("about");
 const [busy,setBusy]=useState(false),[registered,setRegistered]=useState(false),[error,setError]=useState("");
 const [grade,setGrade]=useState("");
 const [complete,setComplete]=useState(false);
 function validateForm(form: HTMLFormElement) {
   const { errors } = readApplication(Object.fromEntries(new FormData(form)));
   setComplete(Object.keys(errors).length === 0);
   return errors;
 }
 function open(d:"faq"|"about"){setDoc(d);modal.current?.showModal()}
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault(); if(busy)return;
   const [validationError] = Object.values(validateForm(e.currentTarget));
   if(validationError){setError(validationError);return}
   const f = new FormData(e.currentTarget);
   setError("");setBusy(true);
   try{
    const res=await fetch("/api/basvuru",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(f))});
    const out=await res.json() as {ok?:boolean;error?:string};
    if(!res.ok||!out.ok)throw new Error(out.error||"Başvuru kaydedilemedi. Lütfen tekrar deneyin.");
    setRegistered(true);
   }catch(e){setError(e instanceof Error && /[çşğüıİö]/i.test(e.message)?e.message:"Bağlantınızı kontrol edip tekrar deneyin.")}
   finally{setBusy(false)}
 }
 return <><header><div className="wrap headerInner"><Brand/><nav aria-label="Ana menü"><button className="navLink" onClick={()=>open("about")}>Sınav Hakkında</button><button className="navLink" onClick={()=>open("faq")}>Sık Sorulanlar</button><a className="navApply" href="/yonetim"><LockKeyhole size={16}/> Yönetim Girişi</a></nav></div></header>
 <main className="wrap"><section className="hero" aria-labelledby="hero-title"><div className="gridArt" aria-hidden="true"/><div className="heroCopy"><div className="heroLabel"><span className="liveDot"/> BAŞVURULAR AÇIK</div><h1 id="hero-title">Bursluluk<br/><span>Deneme Sınavı</span></h1><p>9, 10 ve 11. sınıf öğrencileri için Anka Derslik<br className="wideOnly"/> bursluluk deneme sınavına başvurun.</p><a className="heroApply" href="#basvuru"><PencilLine size={18}/> Sınava Başvur</a></div><div className="art" aria-hidden="true"><i className="orbit"/><i className="star s1">✦</i><i className="star s2">✦</i><i className="star s3">+</i><i className="star s4">+</i><i className="star s5">✦</i><img src="/kitaplar.webp" alt="" fetchPriority="high"/></div></section>
 <div className="columns"><section className="card formCard" id="basvuru"><div className="cardHead"><span className="iconBox"><ClipboardList/></span><h2>Başvuru Formu</h2></div>
 {registered?<div className="success" role="status"><CircleCheck size={40}/><h3>Başvurunuz alındı</h3><p>{grade}. sınıf bursluluk deneme sınavı için kaydınız tamamlandı.</p><button type="button" className="secondary" onClick={()=>{setRegistered(false);setGrade("");setComplete(false);setError("")}}>Başka bir öğrenci için başvur</button></div>:
 <><p className="intro">Başvuruyu göndermek için tüm alanları doldurun.</p><form method="post" action="/api/basvuru" onSubmit={submit}
 onChange={e=>{validateForm(e.currentTarget);setError("")}}
 onBlur={e=>{const field=e.target;if(field instanceof HTMLInputElement && field.value.trim() && field.type!=="radio"){const errors=validateForm(e.currentTarget);setError(errors[field.name]||"")}}}>
 <div className="fields"><label>Öğrencinin adı <span>*</span><input autoComplete="given-name" name="firstName" required maxLength={70} placeholder="Adınız"/></label><label>Öğrencinin soyadı <span>*</span><input autoComplete="family-name" name="lastName" required maxLength={70} placeholder="Soyadınız"/></label></div>
 <label>Öğrencinin T.C. kimlik numarası <span>*</span><input type="text" name="nationalId" inputMode="numeric" autoComplete="off" minLength={11} maxLength={11} pattern="[1-9][0-9]{10}" required placeholder="11 haneli T.C. kimlik numarası"/></label>
 <fieldset><legend>Sınıf düzeyi <span>*</span></legend><div className="gradeChoices">{grades.map(g=><label key={g} className={grade===g?"selected":""}><input type="radio" name="grade" value={g} required checked={grade===g} onChange={()=>setGrade(g)}/><span className="radioMark"/>{g}. Sınıf</label>)}</div></fieldset>
 <div className="fields phoneFields">
 <label>Öğrenci telefon numarası <span>*</span><input type="tel" name="studentPhone" required autoComplete="section-student tel" maxLength={24} placeholder="05XX XXX XX XX"/></label>
 <label>Veli telefon numarası <span>*</span><input type="tel" name="guardianPhone" required autoComplete="section-guardian tel" maxLength={24} placeholder="05XX XXX XX XX"/></label>
 </div>
 <p className="privacy"><LockKeyhole size={15}/>Bilgileriniz sınav kaydı ve sınavla ilgili iletişim için kullanılır.</p>
 {error&&<p className="error" role="alert">{error}</p>}
 <button className="submit" disabled={busy || !complete} type="submit"><Check size={18}/>{busy?"Kaydediliyor…":"Başvuruyu Tamamla"}</button></form></>}</section>
 <aside className="card infoCard"><div className="cardHead"><span className="iconBox"><BookOpen/></span><h2>Sınav Bilgileri</h2></div>
 <div className="infoRow"><GraduationCap/><div><small>Katılımcılar</small><strong>9, 10 ve 11. sınıf öğrencileri</strong></div></div><div className="infoRow"><School/><div><small>Düzenleyen kurum</small><strong>Anka Derslik Kurs Merkezi</strong></div></div><div className="infoRow"><MapPin/><div><small>Şehir</small><strong>Bolu</strong></div></div><div className="infoRow"><CalendarDays/><div><small>Sınav tarihi</small><strong>Henüz açıklanmadı</strong></div></div>
 <button className="faqLink" onClick={()=>open("faq")}><Info size={17}/> Sık sorulan sorular</button>
 </aside></div></main>
 <footer className="wrap"><Brand/><span>Özel Bolu Anka Derslik Kurs Merkezi</span></footer>
 <dialog ref={modal} aria-labelledby="dialogTitle" onClick={e=>{if(e.target===modal.current)modal.current?.close()}}><div className="dialogHead"><h2 id="dialogTitle">{doc==="faq"?"Sık Sorulan Sorular":"Sınav Hakkında"}</h2><button className="close" aria-label="Kapat" onClick={()=>modal.current?.close()}><X size={21}/></button></div>{doc==="faq"?faqs.map(([q,a])=><details key={q}><summary>{q}<Plus size={16}/></summary><p>{a}</p></details>):<><p>Özel Bolu Anka Derslik Kurs Merkezi tarafından düzenlenen bursluluk deneme sınavına 9, 10 ve 11. sınıf öğrencileri başvurabilir.</p><p>Kayıt için öğrencinin adı, soyadı, T.C. kimlik numarası, sınıfı, öğrenci telefon numarası ve veli telefon numarası gerekir. Sınav tarihi ve oturum saatleri henüz açıklanmadı.</p><a className="navApply" href="#basvuru" onClick={()=>modal.current?.close()}>Başvuru formuna git</a></>}</dialog>
 </>;
}
