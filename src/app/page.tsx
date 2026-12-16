import { Gift, Ticket, Users, Send, PartyPopper, Sparkles } from "lucide-react";
import Link from "next/link";
import { HeroArt, Demo } from "@/components/home";
const steps = [
  [Gift, "Çekilişini oluştur", "Bir isim ver, özel gününe uygun temayı seç."],
  [
    Users,
    "Sevdiklerini ekle",
    "Aileni ve arkadaşlarını isimleriyle listeye ekle.",
  ],
  [
    Send,
    "Kodları paylaş",
    "Ortak bağlantıyı gruba, kişisel kodları özelden gönder.",
  ],
  [PartyPopper, "Torbanı salla", "Kime hediye alacağını sadece sen öğren."],
] as const;
export default function Home() {
  return (
    <main className="home">
      <section className="hero">
        <div className="intro">
          <div className="kicker">
            <Sparkles />
            Sevdiklerinle aynı torbada buluş.
          </div>
          <h1>
            Hediyeler sürpriz,
            <br />
            <em>mesafeler önemsiz.</em>
          </h1>
          <p>
            Sevdiklerinle nerede olursanız olun çekiliş yapın. Kimin kime hediye
            alacağını yalnızca ilgili kişi öğrensin.
          </p>
          <div className="actions">
            <Link className="btn gold" href="/create">
              <Gift />
              Çekiliş Oluştur
            </Link>
            <Link className="btn outline" href="/join">
              <Ticket />
              Çekilişe Katıl
            </Link>
          </div>
        </div>
        <HeroArt />
      </section>
      <section id="nasil">
        <div className="heading">
          <i /> <h2>Nasıl Çalışır?</h2> <i />
        </div>
        <div className="steps">
          {steps.map(([Icon, title, copy], i) => (
            <article key={title}>
              <div>
                <Icon />
                <b>{i + 1}</b>
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <Demo />
      </section>
    </main>
  );
}
