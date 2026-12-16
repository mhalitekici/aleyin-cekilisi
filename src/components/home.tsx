"use client";
import Image from "next/image";
import { Play, ChevronDown } from "lucide-react";
import { useState } from "react";
import dynamic from "next/dynamic";
const Experience = dynamic(() => import("./experience"), { ssr: false });
export function HeroArt() {
  return (
    <div
      className="art"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") {
          const b = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--px",
            ((e.clientX - b.left) / b.width - 0.5) * 14 + "px",
          );
        }
      }}
    >
      <Image
        src="/torba.webp"
        alt="Altın kurdeleli kadife çekiliş torbası ve etrafında süzülen hediyeler"
        width={1254}
        height={1254}
        sizes="(max-width:760px) 100vw, (max-width: 1400px) 49vw, 665px"
        preload
      />
      <a href="#demo" className="try">
        <Play size={15} fill="currentColor" />
        Torbayı dene
        <ChevronDown size={15} />
      </a>
    </div>
  );
}
export function Demo() {
  const [key, set] = useState(1);
  return (
    <div id="demo">
      <div>
        <span className="kicker">Deneme çekilişi</span>
        <h2>Bir kez de sen salla!</h2>
        <p>
          Torbayı dene, sürprizi gör. Bu örnek çekiliş gerçek bir sonucu
          etkilemez.
        </p>
      </div>
      <Experience
        key={key}
        demo
        reset={() => set(key + 1)}
        event={{
          slug: "",
          organizer: "Aleyna",
          title: "Deneme çekilişi",
          description: "",
          date: "",
          budget: "",
          currency: "TRY",
          theme: "winter",
          closed: false,
          expired: false,
        }}
      />
    </div>
  );
}
