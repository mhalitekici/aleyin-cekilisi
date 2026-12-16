"use client";
import { useState } from "react";
import { Frame } from "@/components/shared";
import { slugPattern } from "@/lib/model";
import { useRouter } from "next/navigation";
import { Ticket } from "lucide-react";
export default function Join() {
  const router = useRouter();
  const [error, set] = useState(false);
  return (
    <Frame>
      <form
        className="sheet slim"
        onSubmit={(e) => {
          e.preventDefault();
          const input = String(
            new FormData(e.currentTarget).get("link"),
          ).trim();
          try {
            const url = new URL(input, location.origin);
            const slug = url.pathname.split("/")[2];
            if (
              url.origin === location.origin &&
              url.pathname.startsWith("/draw/") &&
              slugPattern.test(slug)
            ) {
              router.push("/draw/" + slug);
              return;
            }
          } catch {}
          set(true);
        }}
      >
        <Ticket size={40} />
        <h1>Çekilişe Katıl</h1>
        <p>
          Organizatörün gönderdiği ortak bağlantıyı buraya yapıştır. Kişisel
          kodunu bir sonraki ekranda gireceksin.
        </p>
        <label>
          Çekiliş bağlantısı
          <input
            name="link"
            type="url"
            required
            placeholder="https://…/draw/…"
          />
        </label>
        {error && <p role="alert">Çekiliş bağlantısını kontrol et.</p>}
        <button className="btn gold">Çekilişe Git</button>
      </form>
    </Frame>
  );
}
