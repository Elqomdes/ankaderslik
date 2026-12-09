import { LockKeyhole } from "lucide-react";
import { adminAccess } from "../../lib/admin";
import { chatGPTSignInPath, chatGPTSignOutPath } from "../chatgpt-auth";
import Records from "./records";
export const dynamic = "force-dynamic";
export const metadata = {title:"Yönetim | Anka Derslik",robots:{index:false,follow:false}};
export default async function Admin() {
  const access = await adminAccess();
  return <><header><div className="wrap headerInner"><a className="brand" href="/"><img src="/favicon.svg" alt="" width="43" height="43"/><span>anka<span className="lightBrand">derslik</span></span></a>
    {access !== "anonymous" && <a className="navApply" href={chatGPTSignOutPath("/yonetim")} target="_top">Çıkış yap</a>}</div></header>
    <main className="wrap adminMain">{access === "authorized" ? <Records/> :
    <section className="card adminLogin"><span className="iconBox"><LockKeyhole/></span><h1>{access === "anonymous" ? "Yönetim girişi" : "Erişim yetkiniz yok"}</h1>
    <p>{access === "anonymous" ? "Başvuruları görmek ve Excel olarak indirmek için yönetici hesabınızla giriş yapın." : "Bu hesap başvuru listesine erişemiyor. Çıkış yaparak yetkili hesapla giriş yapabilirsiniz."}</p>
    {access === "anonymous" && <a className="navApply" href={chatGPTSignInPath("/yonetim")} target="_top">ChatGPT ile giriş yap</a>}
    <a className="backLink" href="/">Öğrenci başvuru formuna dön</a></section>}</main></>;
}
