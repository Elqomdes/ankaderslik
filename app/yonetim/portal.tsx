"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import Records from "./records";

const endpoint = "/api/yonetim/oturum";
export default function AdminPortal() {
  const [access,setAccess] = useState<"loading"|"guest"|"admin">("loading");
  const [busy,setBusy] = useState(false), [error,setError] = useState("");
  useEffect(()=>{
    const controller=new AbortController();
    fetch(endpoint,{cache:"no-store",signal:controller.signal})
      .then(async res=>{
        if(!res.ok)throw new Error();
        const body=await res.json() as {authenticated:boolean};
        if(!controller.signal.aborted)setAccess(body.authenticated?"admin":"guest");
      }).catch(()=>{if(!controller.signal.aborted){setAccess("guest");setError("Oturum kontrol edilemedi. Tekrar giriş yapabilirsiniz.")}});
    return ()=>controller.abort();
  },[]);
  async function changeSession(body:Record<string,string>){
    setBusy(true);setError("");
    try {
      const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
      const result=await res.json() as {authenticated?:boolean;error?:string};
      if(!res.ok)throw new Error(result.error || "İşlem tamamlanamadı.");
      setAccess(result.authenticated?"admin":"guest");
    }catch(e){setError(e instanceof Error?e.message:"Bağlantı kurulamadı. Tekrar deneyin.")}
    finally{setBusy(false)}
  }
  function login(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(busy)return;
    const form=new FormData(e.currentTarget);
    void changeSession({username:String(form.get("username")??""),password:String(form.get("password")??"")});
  }
  return <><header><div className="wrap headerInner"><a className="brand brandOfficial" href="/" aria-label="Anka Derslik ana sayfası"><img src="/anka-derslik-logo.jpeg" alt="" width="58" height="58"/><span>ANKA <small>DERSLİK</small></span></a>
    {access==="admin"&&<button className="navApply" disabled={busy} onClick={()=>changeSession({action:"logout"})}>Çıkış yap</button>}</div></header>
    <main className="wrap adminMain">{access==="loading"?<p role="status">Oturum kontrol ediliyor…</p>:access==="admin"?<>{error&&<p role="alert">{error}</p>}<Records/></>:
    <section className="card adminLogin"><span className="iconBox"><LockKeyhole/></span><h1>Yönetim girişi</h1>
    <form method="post" action={endpoint} onSubmit={login} className="adminLoginForm">
    <label>Kullanıcı adı<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={100} required/></label>
    <label>Şifre<input type="password" name="password" autoComplete="current-password" maxLength={256} required/></label>
    {error&&<p className="error" role="alert">{error}</p>}
    <button className="submit" disabled={busy}>{busy?"Giriş yapılıyor…":"Giriş yap"}</button></form>
    <a className="backLink" href="/">Öğrenci başvuru formuna dön</a></section>}</main></>;
}
