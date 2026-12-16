"use client";
import { use, useEffect, useState } from "react";
import { Frame, Details, api, ApiError } from "@/components/shared";
import { type EventInfo, type Guest, themes } from "@/lib/model";
import { FlatBag } from "@/components/bag";
import Experience from "@/components/experience";
export default function Draw({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [event, set] = useState<EventInfo>(),
    [guest, welcome] = useState<Guest>(),
    [err, error] = useState(""),
    [busy, wait] = useState(false),
    [code, write] = useState("");
  useEffect(() => {
    let alive = true;
    async function start() {
      try {
        const e = await api<EventInfo>(slug + "/info");
        const g = await api<Guest>(slug + "/guest").catch(() => undefined);
        if (alive) {
          set(e);
          welcome(g);
        }
      } catch (e) {
        if (alive) error((e as Error).message);
      }
    }
    void start();
    const hide = () => {
      document.body.style.visibility = "hidden";
    };
    const show = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
      else document.body.style.visibility = "visible";
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", show);
    return () => {
      alive = false;
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", show);
      document.body.style.visibility = "visible";
    };
  }, [slug]);
  async function login() {
    wait(true);
    error("");
    try {
      welcome(await api<Guest>(slug + "/login", { code }));
      write("");
    } catch (e) {
      error((e as ApiError).message);
    } finally {
      wait(false);
    }
  }
  if (!event)
    return (
      <Frame>
        <p role="status">{err || "Torban hazırlanıyor…"}</p>
      </Frame>
    );
  return (
    <Frame theme={event.theme}>
      <div className="draw">
        <small>
          {themes[event.theme].label} · {event.title}
        </small>
        {!guest ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void login();
            }}
          >
            <FlatBag theme={event.theme} />
            <h1>Bakalım bu çekilişte sana kim çıkacak?</h1>
            <Details event={event} />
            <p>{event.description}</p>
            <p>
              {event.organizer} tarafından gönderilen 4 haneli kişisel kodu gir.
            </p>
            <div className="otp">
              <input
                aria-label="Kişisel kod"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{4}"
                required
                value={code}
                onChange={(e) =>
                  write(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
              />
              {[0, 1, 2, 3].map((i) => (
                <span
                  aria-hidden
                  key={i}
                  className={i === code.length ? "current" : ""}
                >
                  {code[i]}
                </span>
              ))}
            </div>
            {err && <p role="alert">{err}</p>}
            <button className="btn gold" disabled={busy || code.length !== 4}>
              Çekilişime Katıl
            </button>
          </form>
        ) : (
          <Experience
            guest={guest}
            event={event}
            reset={() => {
              welcome(undefined);
              error("");
            }}
          />
        )}
      </div>
    </Frame>
  );
}
