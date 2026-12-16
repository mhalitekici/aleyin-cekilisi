"use client";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import { Sparkles, Heart, CheckCircle } from "lucide-react";
import { api, ApiError, Modal, Details, vars } from "./shared";
import { Bag } from "./bag";
import { type EventInfo, type Guest, themes } from "@/lib/model";
export default function Experience({
  event,
  guest,
  demo,
  reset,
}: {
  event: EventInfo;
  guest?: Guest;
  demo?: boolean;
  reset: () => void;
}) {
  const [phase, stage] = useState(guest?.done ? "used" : "idle"),
    [confirm, ask] = useState(false),
    [name, show] = useState(""),
    [err, error] = useState("");
  const pending = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  async function draw() {
    if (pending.current) return;
    pending.current = true;
    ask(false);
    stage("waiting");
    error("");
    try {
      const data = demo
        ? { recipient: "Deniz" }
        : await api<{ recipient: string }>(event.slug + "/reveal", {
            confirm: true,
            viewer: guest?.name,
          });
      show(data.recipient);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stage("result");
        return;
      }
      stage("play");
      timer.current = setTimeout(() => stage("result"), 3800);
    } catch (e) {
      const ex = e as ApiError;
      if (ex.status === 409) {
        stage("used");
        return;
      }
      error(
        !ex.status || ex.status >= 500
          ? "Bağlantı kesildi. Sonucun açılmış ve tekrar alınamayacak olabilir. Durumu kontrol etmek için sayfayı yenile."
          : ex.message,
      );
      stage("error");
    }
  }
  function finish() {
    show("");
    ask(false);
    stage("done");
    if (!demo)
      void api(event.slug + "/finish", {
        confirm: true,
        viewer: guest?.name,
      }).catch(() => {});
  }
  const finished = phase === "done" || phase === "used";
  return (
    <div className="experience" style={vars(event.theme)}>
      {finished ? (
        <div className="enter">
          <CheckCircle size={60} />
          <h1>
            {phase === "used"
              ? "Bu çekilişteki sonucunu daha önce görüntüledin."
              : "Çekilişin tamamlandı!"}
          </h1>
          <p>Şimdi sıra sevdiklerini mutlu etmekte. 🎁</p>
          <button className="btn outline" onClick={reset}>
            {demo ? "Tekrar Dene" : "Başka Bir Kod Gir"}
          </button>
        </div>
      ) : phase === "error" ? (
        <p role="alert">{err}</p>
      ) : phase === "result" ? (
        <>
          <div className="result" aria-live="polite">
            {Array.from({ length: 36 }, (_, i) => (
              <i
                aria-hidden
                key={i}
                style={
                  {
                    left: ((i * 37) % 100) + "%",
                    background: ["var(--bag)", "var(--accent)", "#fff6dc"][
                      i % 3
                    ],
                    animationDelay: i * 0.035 + "s",
                  } as CSSProperties
                }
              />
            ))}
            <Heart fill="currentColor" />
            <strong>{demo ? "DENEME SONUCU" : "VE SANA ÇIKAN KİŞİ…"}</strong>
            <h1 data-testid="recipient">{name}</h1>
            <p>
              Bu çekilişte <b>{name}</b> için hediye alacaksın!
            </p>
            <Details event={event} />
            <span>{themes[event.theme].mark}</span>
          </div>
          <p>
            {demo
              ? "Bu bir deneme çekilişidir."
              : "Bu sonucu tekrar görüntüleyemezsin. Ekran görüntüsü alarak galerine kaydetmeyi unutma!"}
          </p>
          <button
            className="btn gold"
            onClick={() => (demo ? reset() : ask(true))}
          >
            {demo ? "Tekrar Dene" : "Kaydettim, Çekilişi Tamamla"}
          </button>
          {confirm && (
            <Modal title="Sonucunu kaydettin mi?" cancel={() => ask(false)}>
              <p>
                Sonucunu kaydettiğinden emin misin? Bu ekranı daha sonra tekrar
                açamayacaksın.
              </p>
              <button className="btn gold" onClick={finish}>
                Evet, Tamamla
              </button>
            </Modal>
          )}
        </>
      ) : (
        <>
          {guest && (
            <>
              <h1>Hoş geldin, {guest.name}!</h1>
              <p>Sürprizini öğrenmeye hazır mısın?</p>
            </>
          )}
          <Bag
            theme={event.theme}
            playing={phase === "play"}
            fail={() => stage((p) => (p === "play" ? "result" : p))}
          />
          <p role="status">
            {phase === "idle"
              ? "Hazırsan torbanı salla!"
              : "Sürprizin hazırlanıyor…"}
          </p>
          <button
            className="btn gold"
            disabled={phase !== "idle"}
            onClick={() => (demo ? draw() : ask(true))}
          >
            <Sparkles />
            Torbayı Salla
          </button>
          {confirm && (
            <Modal title="Hazır mısın?" cancel={() => ask(false)}>
              <p>
                Çekiliş sonucunu yalnızca bir kez görüntüleyebilirsin. Sonucunu
                öğrendiğinde ekran görüntüsü almayı unutma.
              </p>
              <button className="btn gold" onClick={draw}>
                Hazırım, Çekilişi Yap
              </button>
            </Modal>
          )}
        </>
      )}
    </div>
  );
}
