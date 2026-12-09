"use client";
import { useState, useEffect } from "react";
import { FileDown, ClipboardList } from "lucide-react";
type RecordRow = { firstName:string; lastName:string; nationalId:string|null; grade:string; contactPhone:string; guardianPhone:string|null; createdAt:string };
type Result = {total:number; page:number; pages:number; rows:RecordRow[]};
export default function Records() {
  const [page,setPage]=useState(1),[reload,setReload]=useState(0);
  const [data,setData]=useState<Result|null>(null),[error,setError]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    setError("");setData(null);
    async function load(){
      const res=await fetch("/api/yonetim/basvurular?sayfa="+page,{cache:"no-store",signal:controller.signal});
      if(!res.ok)throw new Error(res.status===403||res.status===401?"Yönetici oturumunuzu kontrol edin.":"Başvurular yüklenemedi.");
      const result=await res.json() as Result;
      if(!controller.signal.aborted)setData(result);
    }
    load().catch(e=>{if(!controller.signal.aborted)setError(e.message)});
    return ()=>controller.abort();
  },[page,reload]);
  return <section className="card records"><div className="recordsHead"><div className="cardHead"><span className="iconBox"><ClipboardList/></span><h1>Sınav başvuruları</h1></div><a className="navApply" href="/api/yonetim/excel" download><FileDown size={17}/>Excel olarak indir</a></div>
  {error?<p role="alert">{error} <button className="secondary" onClick={()=>setReload(v=>v+1)}>Tekrar dene</button></p>:
  !data?<p role="status">Başvurular yükleniyor…</p>:!data.total?<p>Henüz başvuru yok. Öğrenciler kayıt yaptığında bu listede görünecek.</p>:<>
  <p>{data.total} başvuru</p><div className="tableScroll" tabIndex={0} role="region" aria-label="Öğrenci başvuruları"><table><thead><tr>{["Ad soyad","Sınıf","T.C. kimlik no (son 4)","Öğrenci / iletişim telefonu","Veli telefonu","Başvuru zamanı"].map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>
  {data.rows.map((r,i)=><tr key={i}><td>{r.firstName} {r.lastName}</td><td>{r.grade}. sınıf</td><td>{r.nationalId??"—"}</td><td>{r.contactPhone}</td><td>{r.guardianPhone??"—"}</td><td>{r.createdAt}</td></tr>)}</tbody></table></div>
  {data.pages>1&&<div className="pager"><button className="secondary" disabled={data.page===1} onClick={()=>setPage(data.page-1)}>Önceki</button><span>{data.page} / {data.pages}</span><button className="secondary" disabled={data.page===data.pages} onClick={()=>setPage(data.page+1)}>Sonraki</button></div>}</>}
  </section>;
}
