"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CircleCheck,
  ClipboardList,
  GraduationCap,
  Info,
  LockKeyhole,
  MapPin,
  Medal,
  PencilLine,
  Phone,
  Plus,
  School,
  ShieldCheck,
  X,
} from "lucide-react";
import { grades, readApplication } from "../lib/application";

const sessions = [
  { title: "1. Oturum", day: "9 Ocak Cumartesi", time: "10:00" },
  { title: "2. Oturum", day: "9 Ocak Cumartesi", time: "14:00" },
  { title: "3. Oturum", day: "10 Ocak Pazar", time: "10:00" },
];

const scholarships = [
  { rank: "Birinciye", rate: "%100" },
  { rank: "İkinciye", rate: "%75" },
  { rank: "Üçüncüye", rate: "%50" },
  { rank: "Dördüncüye", rate: "%25" },
];

const faqs = [
  ["Kimler başvurabilir?", "Bolu’daki resmî ve özel liselerde 9, 10 veya 11. sınıfta okuyan öğrenciler başvurabilir."],
  ["Sınav ne zaman?", "Sınav 9–10 Ocak 2027 tarihlerinde üç oturum hâlinde yapılacaktır. Cumartesi 10.00 ve 14.00, pazar 10.00 oturumları vardır."],
  ["Bu form kesin kayıt mı?", "Bu form ön başvuru içindir. Kesin başvuru veli tarafından kurs müdürlüğüne şahsen yapılmalıdır."],
  ["Sonuçlar ne zaman açıklanacak?", "Bursluluk sınavı sonuçları 20 Ocak 2027 tarihinde açıklanacaktır."],
];

function Brand() {
  return (
    <a className="brand brandOfficial" href="/" aria-label="Anka Derslik ana sayfası">
      <img src="/anka-derslik-logo.jpeg" alt="" width="58" height="58" />
      <span>ANKA <small>DERSLİK</small></span>
    </a>
  );
}

export default function Home() {
  const modal = useRef<HTMLDialogElement>(null);
  const [doc, setDoc] = useState<"faq" | "about">("about");
  const [busy, setBusy] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [error, setError] = useState("");
  const [grade, setGrade] = useState("");
  const [complete, setComplete] = useState(false);

  function validateForm(form: HTMLFormElement) {
    const { errors } = readApplication(Object.fromEntries(new FormData(form)));
    setComplete(Object.keys(errors).length === 0);
    return errors;
  }

  function open(document: "faq" | "about") {
    setDoc(document);
    modal.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const [validationError] = Object.values(validateForm(event.currentTarget));
    if (validationError) {
      setError(validationError);
      return;
    }
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/basvuru", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Başvuru kaydedilemedi. Lütfen tekrar deneyin.");
      setRegistered(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header>
        <div className="wrap headerInner">
          <Brand />
          <nav aria-label="Ana menü">
            <button className="navLink" onClick={() => open("about")}>Sınav Hakkında</button>
            <button className="navLink" onClick={() => open("faq")}>Sık Sorulanlar</button>
            <a className="navApply" href="/yonetim"><LockKeyhole size={16} /> Yönetim Girişi</a>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section className="hero brandHero" aria-labelledby="hero-title">
          <div className="gridArt" aria-hidden="true" />
          <div className="heroCopy">
            <div className="heroLabel"><span className="liveDot" /> 2027–2028 EĞİTİM–ÖĞRETİM YILI</div>
            <h1 id="hero-title">Bursluluk<br /><span>Sınavı</span></h1>
            <p>Bolu’daki resmî ve özel liselerde okuyan 9, 10 ve 11. sınıf öğrencileri için.</p>
            <div className="heroActions">
              <a className="heroApply" href="#basvuru"><PencilLine size={18} /> Ön Başvuru Yap</a>
              <span className="deadlinePill">Son başvuru <strong>8 Ocak</strong></span>
            </div>
          </div>
          <div className="logoStage" aria-hidden="true">
            <img src="/anka-derslik-logo.jpeg" alt="" fetchPriority="high" />
          </div>
        </section>

        <section className="examHighlights" aria-labelledby="burs-title">
          <div className="sectionIntro">
            <span className="eyebrow">BAŞARIYA GÖRE EĞİTİM BURSU</span>
            <h2 id="burs-title">Derece bursları</h2>
            <p>Sınava katılan her öğrenci %10 eğitim bursu kazanır.</p>
          </div>
          <div className="scholarshipGrid">
            {scholarships.map((item, index) => (
              <article className={index === 0 ? "scholarship featured" : "scholarship"} key={item.rank}>
                <Medal aria-hidden="true" />
                <strong>{item.rate}</strong>
                <span>{item.rank} burs</span>
              </article>
            ))}
          </div>
        </section>

        <section className="scheduleSection" aria-labelledby="takvim-title">
          <div className="scheduleHeading">
            <CalendarDays aria-hidden="true" />
            <div><span className="eyebrow">SINAV TAKVİMİ</span><h2 id="takvim-title">9–10 Ocak 2027</h2></div>
          </div>
          <div className="sessionGrid">
            {sessions.map((session) => (
              <article className="sessionCard" key={session.title}>
                <span>{session.title}</span>
                <strong>{session.time}</strong>
                <small>{session.day}</small>
              </article>
            ))}
          </div>
          <div className="examNotice">
            <ShieldCheck aria-hidden="true" />
            <p>Bu form <strong>ön başvuru</strong> içindir. Kesin başvuru veli tarafından kurs müdürlüğüne şahsen yapılır. Sonuçlar 20 Ocak 2027’de açıklanır.</p>
          </div>
        </section>

        <div className="columns">
          <section className="card formCard" id="basvuru">
            <div className="cardHead">
              <span className="iconBox"><ClipboardList /></span>
              <div><span className="eyebrow">ONLINE ÖN BAŞVURU</span><h2>Başvuru Formu</h2></div>
            </div>
            {registered ? (
              <div className="success" role="status">
                <CircleCheck size={40} />
                <h3>Ön başvurunuz alındı</h3>
                <p>{grade}. sınıf bursluluk sınavı ön başvurunuz kaydedildi. Kesin başvuru için velinizin kurs müdürlüğüne şahsen başvurması gerekir.</p>
                <button type="button" className="secondary" onClick={() => { setRegistered(false); setGrade(""); setComplete(false); setError(""); }}>
                  Başka bir öğrenci için başvur
                </button>
              </div>
            ) : (
              <>
                <p className="intro">Ön başvuruyu göndermek için tüm öğrenci ve veli bilgilerini doldurun.</p>
                <form method="post" action="/api/basvuru" onSubmit={submit}
                  onChange={(event) => { validateForm(event.currentTarget); setError(""); }}
                  onBlur={(event) => {
                    const field = event.target;
                    if (field instanceof HTMLInputElement && field.value.trim() && field.type !== "radio") {
                      const errors = validateForm(event.currentTarget);
                      setError(errors[field.name] || "");
                    }
                  }}>
                  <div className="fields">
                    <label>Öğrencinin adı <span>*</span><input autoComplete="given-name" name="firstName" required maxLength={70} placeholder="Adınız" /></label>
                    <label>Öğrencinin soyadı <span>*</span><input autoComplete="family-name" name="lastName" required maxLength={70} placeholder="Soyadınız" /></label>
                  </div>
                  <label>Öğrencinin T.C. kimlik numarası <span>*</span>
                    <input type="text" name="nationalId" inputMode="numeric" autoComplete="off" minLength={11} maxLength={11} pattern="[1-9][0-9]{10}" required placeholder="11 haneli T.C. kimlik numarası" />
                  </label>
                  <fieldset>
                    <legend>Sınıf düzeyi <span>*</span></legend>
                    <div className="gradeChoices">
                      {grades.map((item) => (
                        <label key={item} className={grade === item ? "selected" : ""}>
                          <input type="radio" name="grade" value={item} required checked={grade === item} onChange={() => setGrade(item)} />
                          <span className="radioMark" />{item}. Sınıf
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="fields phoneFields">
                    <label>Öğrenci telefon numarası <span>*</span><input type="tel" name="studentPhone" required autoComplete="section-student tel" maxLength={24} placeholder="05XX XXX XX XX" /></label>
                    <label>Veli telefon numarası <span>*</span><input type="tel" name="guardianPhone" required autoComplete="section-guardian tel" maxLength={24} placeholder="05XX XXX XX XX" /></label>
                  </div>
                  <p className="privacy"><LockKeyhole size={15} />Bilgileriniz yalnızca sınav kaydı ve sınavla ilgili iletişim için kullanılır.</p>
                  {error && <p className="error" role="alert">{error}</p>}
                  <button className="submit" disabled={busy || !complete} type="submit"><Check size={18} />{busy ? "Kaydediliyor…" : "Ön Başvuruyu Tamamla"}</button>
                </form>
              </>
            )}
          </section>

          <aside className="card infoCard">
            <div className="cardHead"><span className="iconBox"><BookOpen /></span><h2>Sınav Bilgileri</h2></div>
            <div className="infoRow"><GraduationCap /><div><small>Katılımcılar</small><strong>9, 10 ve 11. sınıf öğrencileri</strong></div></div>
            <div className="infoRow"><School /><div><small>Düzenleyen kurum</small><strong>Anka Derslik Kurs Merkezi</strong></div></div>
            <div className="infoRow"><CalendarDays /><div><small>Sınav tarihi</small><strong>9–10 Ocak 2027</strong></div></div>
            <div className="infoRow"><Award /><div><small>Son başvuru</small><strong>8 Ocak 2027</strong></div></div>
            <div className="infoRow"><MapPin /><div><small>Adres</small><strong>Tabaklar Mah. Haznedarlar Sok. No:28 Merkez/Bolu</strong></div></div>
            <div className="infoRow"><Phone /><div><small>Telefon</small><a href="tel:+905010270242"><strong>0 (501) 027 02 42</strong></a></div></div>
            <button className="faqLink" onClick={() => open("faq")}><Info size={17} /> Sık sorulan sorular</button>
          </aside>
        </div>
      </main>

      <footer className="wrap">
        <Brand />
        <div className="footerContact">
          <a href="tel:+905010270242"><Phone size={15} /> 0 (501) 027 02 42</a>
          <span>Tabaklar Mah. Haznedarlar Sok. No:28 Merkez/Bolu</span>
        </div>
      </footer>

      <dialog ref={modal} aria-labelledby="dialogTitle" onClick={(event) => { if (event.target === modal.current) modal.current?.close(); }}>
        <div className="dialogHead">
          <h2 id="dialogTitle">{doc === "faq" ? "Sık Sorulan Sorular" : "Sınav Hakkında"}</h2>
          <button className="close" aria-label="Kapat" onClick={() => modal.current?.close()}><X size={21} /></button>
        </div>
        {doc === "faq" ? faqs.map(([question, answer]) => (
          <details key={question}><summary>{question}<Plus size={16} /></summary><p>{answer}</p></details>
        )) : (
          <>
            <p>2027–2028 eğitim–öğretim yılı bursluluk sınavı Bolu’daki resmî ve özel liselerde okuyan 9, 10 ve 11. sınıf öğrencilerine yöneliktir.</p>
            <p>Sınav 9–10 Ocak 2027’de üç oturum hâlinde yapılır. Son başvuru tarihi 8 Ocak, sonuç açıklama tarihi 20 Ocak 2027’dir.</p>
            <p>Online form ön başvuru içindir. Kesin başvuru veli tarafından kurs müdürlüğüne şahsen yapılmalıdır.</p>
            <a className="navApply" href="#basvuru" onClick={() => modal.current?.close()}>Başvuru formuna git</a>
          </>
        )}
      </dialog>
    </>
  );
}
