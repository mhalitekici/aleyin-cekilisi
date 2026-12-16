"use client";
import { use, useCallback, useEffect, useState, useRef } from "react";
import {
  LockKeyhole,
  MessageCircle,
  Share2,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { Frame, api, Modal, Details, CopyButton } from "@/components/shared";
import { type Panel, dateLabel, themes } from "@/lib/model";
function WhatsApp({ text, label }: { text: string; label?: string }) {
  return (
    <a
      className={label ? "btn outline" : "icon"}
      href={"https://wa.me/?text=" + encodeURIComponent(text)}
      rel="noopener noreferrer"
      target="_blank"
      title={label || "Kodu WhatsApp ile paylaş"}
    >
      <MessageCircle />
      {label}
    </a>
  );
}
export default function Manage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [p, set] = useState<Panel>(),
    [err, error] = useState(""),
    [op, ask] = useState(""),
    [busy, wait] = useState(false);
  const recovering = useRef<Promise<unknown> | null>(null);
  const load = useCallback(async () => {
    try {
      const secret = location.hash.slice(1);
      if (secret) {
        history.replaceState(null, "", location.pathname);
        recovering.current = api(slug + "/recover", { secret });
      }
      await recovering.current;
      set(await api<Panel>(slug + "/panel"));
      error("");
    } catch (e) {
      error((e as Error).message);
    }
  }, [slug]);
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) void load();
    };
    void Promise.resolve().then(refresh);
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 30000);
    return () => {
      window.removeEventListener("focus", refresh);
      clearInterval(timer);
    };
  }, [load]);
  async function confirm() {
    wait(true);
    try {
      await api(slug + "/" + op, { confirm: true });
      if (op === "delete") {
        location.replace("/");
        return;
      }
      await load();
    } catch (e) {
      error((e as Error).message);
    }
    ask("");
    wait(false);
  }
  if (!p)
    return (
      <Frame>
        <div className="sheet slim">
          <h1>Çekiliş yönetimi</h1>
          <p role="status">{err || "Hazırlanıyor…"}</p>
        </div>
      </Frame>
    );
  const link = location.origin + "/draw/" + slug,
    privateLink = location.origin + "/manage/" + slug + "#" + p.recovery;
  const shared =
    "🎁 " +
    p.title +
    " hazır!\nAşağıdaki bağlantıdan çekilişe katılabilirsiniz. Herkesin kişisel kodunu özelden göndereceğim.\n" +
    link;
  const done = p.people.filter((x) => x.done).length;
  return (
    <Frame theme={p.theme}>
      <div className="sheet panel">
        <small>Çekiliş yönetimi · {themes[p.theme].label}</small>
        <h1>{p.title}</h1>
        <Details event={p} />
        <p>
          {p.closed
            ? "Çekiliş kapatıldı."
            : p.expired
              ? "Katılım süresi doldu."
              : "Son katılım günü " + dateLabel(p.expires)}
        </p>
        <div className="private">
          <LockKeyhole />
          <div>
            <strong>Özel yönetim bağlantını sakla</strong>
            <p>
              Bu bağlantıyla tüm kodlara erişebilirsin. Aile grubunda paylaşma.
            </p>
            <CopyButton text={privateLink} label="Özel Bağlantıyı Kopyala" />
          </div>
        </div>
        <h2>Ortak çekiliş bağlantısı</h2>
        <a className="link" href={link}>
          {link}
        </a>
        <div className="actions">
          <CopyButton text={link} label="Bağlantıyı Kopyala" />
          <WhatsApp text={shared} label="WhatsApp’ta Paylaş" />
          {typeof navigator.share === "function" && (
            <button
              className="icon"
              aria-label="Paylaş"
              onClick={() => navigator.share({ text: shared }).catch(() => {})}
            >
              <Share2 />
            </button>
          )}
        </div>
        <div className="between">
          <h2>Katılımcılar ({p.people.length})</h2>
          <button className="icon" aria-label="Yenile" onClick={load}>
            <RefreshCw />
          </button>
        </div>
        <span data-testid="progress">
          {done} tamamlandı · {p.people.length - done} bekliyor
        </span>
        <div className="meter">
          <i style={{ width: (done / p.people.length) * 100 + "%" }} />
        </div>
        {p.people.map((person) => (
          <div key={person.name} className="person" data-testid="member">
            <div>
              <strong>{person.name}</strong>
              <small>{person.done ? "Tamamlandı" : "Henüz çekmedi"}</small>
            </div>
            <code>{person.code}</code>
            <CopyButton text={person.code} />
            <WhatsApp
              text={
                "Merhaba " +
                person.name +
                "! 🎁\n" +
                p.title +
                " için sana özel kodun " +
                person.code +
                "\n" +
                link +
                "\nKodunu kimseyle paylaşma. Çekiliş sonucunu yalnızca bir kez görüntüleyebilirsin!"
              }
            />
          </div>
        ))}
        {err && <p role="alert">{err}</p>}
        <div className="actions end">
          {!p.closed && !p.expired && (
            <button className="btn outline" onClick={() => ask("close")}>
              Çekilişi Kapat
            </button>
          )}
          <button className="btn plain danger" onClick={() => ask("delete")}>
            <Trash2 />
            Çekilişi Sil
          </button>
        </div>
        {op && (
          <Modal
            title={
              op === "close" ? "Çekiliş kapatılsın mı?" : "Çekiliş silinsin mi?"
            }
            cancel={() => ask("")}
          >
            <p>
              {op === "close"
                ? "Artık kimse çekiliş yapamayacak."
                : "Tüm katılımcılar, kodlar ve eşleşmeler silinecek."}{" "}
              Bu işlem geri alınamaz.
            </p>
            <button disabled={busy} className="btn gold" onClick={confirm}>
              {op === "close" ? "Evet, Kapat" : "Evet, Sil"}
            </button>
          </Modal>
        )}
      </div>
    </Frame>
  );
}
