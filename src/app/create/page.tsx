"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Plus, X, Check, Sparkles } from "lucide-react";
import { api, Frame, Details, vars } from "@/components/shared";
import {
  formSchema,
  namesSchema,
  keys,
  normal,
  themes,
  type Form,
} from "@/lib/model";
import { FlatBag } from "@/components/bag";
const titles = ["Çekiliş Bilgileri", "Katılımcılar", "Tema Seçimi", "Önizleme"];
export default function Create() {
  const [step, set] = useState(0),
    [err, error] = useState(""),
    [batch, setBatch] = useState("");
  const [f, update] = useState<Form>({
    title: "",
    organizer: "",
    description: "",
    date: "",
    budget: "",
    currency: "TRY",
    theme: "winter",
    names: [],
  });
  const request = useRef(""),
    pending = useRef(false);
  function patch(v: Partial<Form>) {
    error("");
    update({ ...f, ...v });
  }
  function move(n: number) {
    set(n);
    error("");
    window.scrollTo(0, 0);
  }
  function add() {
    const list = [
      ...f.names,
      ...batch
        .split(/\r?\n/)
        .map((n) => n.trim())
        .filter(Boolean),
    ];
    if (list.length > 50) {
      error("En fazla 50 kişi ekleyebilirsin.");
      return;
    }
    patch({ names: list });
    setBatch("");
    return list;
  }
  async function next() {
    if (
      step === 0 &&
      !formSchema
        .omit({ names: true })
        .safeParse(
          Object.fromEntries(Object.entries(f).filter(([k]) => k !== "names")),
        ).success
    )
      return error(
        "Başlık, organizatör adı ve varsa bütçe ile tarihi kontrol et.",
      );
    if (step === 1) {
      const list = batch.trim() ? add() : f.names;
      if (!list) return;
      if (list.length < 2) return error("En az iki kişi ekle.");
      if (new Set(list.map(normal)).size !== list.length)
        return error(
          "Aynı isim birden fazla kez kullanılmış. Mehmet E. ve Mehmet K. gibi ayırt edici isimler yaz.",
        );
      if (!namesSchema.safeParse(list).success)
        return error(
          "İsimler en az bir harf içermeli ve 60 karakteri geçmemeli.",
        );
    }
    if (step < 3) return move(step + 1);
    if (pending.current) return;
    pending.current = true;
    move(4);
    try {
      request.current ||= crypto.randomUUID();
      const [{ slug }] = await Promise.all([
        api<{ slug: string }>("create", { ...f, requestId: request.current }),
        new Promise((r) => setTimeout(r, 1700)),
      ]);
      set(5);
      setTimeout(() => window.location.replace("/manage/" + slug), 550);
    } catch (e) {
      pending.current = false;
      move(3);
      error((e as Error).message);
    }
  }
  return (
    <Frame theme={step >= 2 ? f.theme : "classic"}>
      <form
        className="sheet wizard"
        onSubmit={(e) => {
          e.preventDefault();
          void next();
        }}
      >
        {step < 4 ? (
          <>
            <div
              className="progress"
              aria-label={"Adım " + (step + 1) + " / 4"}
            >
              {titles.map((t, i) => (
                <i key={t} className={i <= step ? "filled" : ""} />
              ))}
            </div>
            <small>Adım {step + 1} / 4</small>
            <h1>{titles[step]}</h1>
          </>
        ) : null}
        <div key={step} className="enter">
          {step === 0 && (
            <>
              <label>
                Çekiliş başlığı
                <input
                  required
                  maxLength={95}
                  placeholder="Yılbaşı Aile Çekilişi"
                  value={f.title}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </label>
              <label>
                Organizatör adı
                <input
                  required
                  maxLength={60}
                  placeholder="Aleyna"
                  value={f.organizer}
                  onChange={(e) => patch({ organizer: e.target.value })}
                />
              </label>
              <label>
                Açıklama (isteğe bağlı)
                <textarea
                  maxLength={500}
                  rows={2}
                  value={f.description}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </label>
              <div className="cols">
                <label>
                  Etkinlik tarihi
                  <input
                    aria-label="Etkinlik tarihi"
                    type="date"
                    value={f.date}
                    onChange={(e) => patch({ date: e.target.value })}
                  />
                </label>
                <label>
                  Hediye bütçesi
                  <input
                    type="number"
                    min=".01"
                    step=".01"
                    max="99999999"
                    placeholder="500"
                    value={f.budget}
                    onChange={(e) => patch({ budget: e.target.value })}
                  />
                </label>
                <label>
                  Para birimi
                  <select
                    value={f.currency}
                    onChange={(e) =>
                      patch({ currency: e.target.value as Form["currency"] })
                    }
                  >
                    {["TRY", "EUR", "USD", "GBP"].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <p>Tarih ve bütçe isteğe bağlı. Katılım süresi 90 gün.</p>
            </>
          )}
          {step === 1 && (
            <>
              <p>Hediye alacaksan kendini de listeye ekle.</p>
              <label>
                İsimler
                <textarea
                  placeholder={"Aleyna\nMehmet\nEmre"}
                  rows={4}
                  value={batch}
                  maxLength={3200}
                  onChange={(e) => setBatch(e.target.value)}
                />
              </label>
              <div className="between">
                <small>Her satıra bir isim · {f.names.length}/50</small>
                <button
                  className="btn outline compact"
                  type="button"
                  onClick={add}
                >
                  <Plus />
                  Ekle
                </button>
              </div>
              {f.names.map((name, i) => (
                <div className="person" key={i}>
                  <input
                    aria-label={"Katılımcı " + (i + 1)}
                    value={name}
                    maxLength={60}
                    onChange={(e) =>
                      patch({
                        names: f.names.map((n, j) =>
                          i === j ? e.target.value : n,
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="icon"
                    aria-label={name + " kişisini sil"}
                    onClick={() =>
                      patch({ names: f.names.filter((_, j) => j !== i) })
                    }
                  >
                    <X />
                  </button>
                </div>
              ))}
            </>
          )}
          {step === 2 && (
            <>
              <p>Torban ve sürpriz kartın hangi renkte olsun?</p>
              <div className="themes">
                {keys.map((k) => (
                  <button
                    type="button"
                    key={k}
                    aria-pressed={f.theme === k}
                    style={vars(k)}
                    onClick={() => patch({ theme: k })}
                  >
                    <FlatBag theme={k} />
                    <strong>{themes[k].label}</strong>
                    {k === f.theme && <Check />}
                    <span aria-hidden>{themes[k].mark}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <div className="preview">
                <FlatBag theme={f.theme} />
                <h2>{f.title}</h2>
                <p>
                  {f.organizer} · {themes[f.theme].label}
                </p>
                <p>{f.description}</p>
                <Details event={f} />
              </div>
              <h3>{f.names.length} katılımcı</h3>
              <p>{f.names.join(" · ")}</p>
              <p>
                Çekiliş oluşturulduktan sonra katılımcılar ve eşleştirmeler
                değiştirilemez. Katılım 90 gün sonra sona erer.
              </p>
            </>
          )}
          {step === 5 && (
            <div className="preview">
              <Check size={54} />
              <h2>Çekiliş torban hazır!</h2>
            </div>
          )}
          {step === 4 && (
            <div className="preview">
              <Sparkles size={54} />
              <h2>İsimler hazırlanıyor…</h2>
              <p>Hediyeler eşleştiriliyor…</p>
            </div>
          )}
        </div>
        {err && <p role="alert">{err}</p>}
        {step < 4 && (
          <div className="wizardEnd">
            {step > 0 && (
              <button
                type="button"
                className="btn plain"
                onClick={() => move(step - 1)}
              >
                <ArrowLeft />
                Geri
              </button>
            )}
            <button className="btn gold">
              {step === 3 ? "Çekilişi Oluştur" : "Devam Et"}
              <ArrowRight />
            </button>
          </div>
        )}
      </form>
    </Frame>
  );
}
