"use client";
import Link from "next/link";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { Menu, X, Gift, CalendarDays, Wallet, Copy, Check } from "lucide-react";
import {
  themes,
  dateLabel,
  money,
  type EventInfo,
  type Theme,
} from "@/lib/model";
export function Logo() {
  return (
    <Link className="logo" href="/">
      <Image src="/mark.svg" alt="" width={43} height={43} />
      Aleyin Çekilişi
    </Link>
  );
}
export function Header() {
  const [shown, set] = useState(false);
  return (
    <header
      onClick={(e) => {
        if ((e.target as Element).closest("a")) set(false);
      }}
    >
      <div className="bar">
        <Logo />
        <nav className={shown ? "open" : ""}>
          <Link href="/#nasil">Nasıl Çalışır?</Link>
          <Link href="/join">Çekilişe Katıl</Link>
          <Link className="btn gold" href="/create">
            <Gift />
            Çekiliş Oluştur
          </Link>
        </nav>
        <button
          className="icon burger"
          aria-label="Menü"
          aria-expanded={shown}
          onClick={() => set(!shown)}
        >
          {shown ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(path: string, body: unknown = {}): Promise<T> {
  let res, data;
  try {
    res = await fetch("/api/events/" + path, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25000),
    });
    data = await res.json();
  } catch {
    throw new ApiError(0, "Bağlantıyla ilgili bir sorun oluştu.");
  }
  if (!res.ok)
    throw new ApiError(
      res.status,
      data.error || "Bir sorun oluştu. Tekrar dene.",
    );
  return data;
}
export function vars(theme: Theme) {
  const t = themes[theme];
  return {
    "--base": t.base,
    "--light": t.light,
    "--accent": t.accent,
    "--bag": t.bag,
    "--ornament": "url(/" + t.decor + ".svg)",
  } as CSSProperties;
}
export function Frame({
  theme = "classic",
  children,
}: {
  theme?: Theme;
  children: ReactNode;
}) {
  return (
    <main className={"frame " + theme} style={vars(theme)}>
      <div className="ornaments" aria-hidden="true" />
      {children}
    </main>
  );
}
export function Details({
  event: e,
}: {
  event: Pick<EventInfo, "date" | "budget" | "currency">;
}) {
  return e.date || e.budget ? (
    <div className="details">
      {e.date && (
        <span>
          <CalendarDays />
          {dateLabel(e.date)}
        </span>
      )}
      {e.budget && (
        <span>
          <Wallet />
          {money(e.budget, e.currency)}
        </span>
      )}
    </div>
  ) : null;
}
export function Modal({
  title,
  children,
  cancel,
}: {
  title: string;
  children: ReactNode;
  cancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={cancel} aria-labelledby="modal-title">
      <h2 id="modal-title">{title}</h2>
      {children}
      <button className="btn plain" onClick={cancel}>
        Henüz Değil
      </button>
    </dialog>
  );
}
export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, set] = useState(false);
  return (
    <button
      className={label ? "btn outline" : "icon"}
      title={label || "Kodu kopyala"}
      aria-label={label || "Kodu kopyala"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set(true);
          setTimeout(() => set(false), 1800);
        } catch {
          window.prompt("Kopyalamak için seç", text);
        }
      }}
    >
      {copied ? <Check /> : <Copy />}
      {copied ? (
        label ? (
          "Kopyalandı"
        ) : (
          <span className="sr">Kopyalandı</span>
        )
      ) : (
        label
      )}
    </button>
  );
}
