"use client";
import {
  useId,
  useEffect,
  useState,
  useRef,
  Component,
  type ReactNode,
  type CSSProperties,
} from "react";
import dynamic from "next/dynamic";
import { themes, type Theme } from "@/lib/model";
import { vars } from "./shared";
const Scene = dynamic(() => import("./scene"), { ssr: false });
export function FlatBag({ theme }: { theme: Theme }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 220 210" aria-hidden className="flat" style={vars(theme)}>
      <defs>
        <radialGradient id={id}>
          <stop stopColor={themes[theme].bag} />
          <stop offset=".74" stopColor={themes[theme].bag} />
          <stop offset="1" stopColor="#160722" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="187" rx="68" ry="9" fill="#070a19" opacity=".6" />
      <path
        d="M81 68Q40 32 69 29Q85 38 97 24Q105 14 127 28Q165 15 151 42L138 71C180 94 211 182 156 186Q110 196 60 186C6 177 42 99 81 68"
        fill={"url(#" + id + ")"}
        stroke="#ffe4a4"
        strokeWidth="1.5"
      />
      <path
        d="M79 70 Q53 145 49 143L92 74 72 178 106 69 143 173 125 70 177 157 135 70"
        fill="#000"
        opacity=".16"
      />
      <g stroke="#f6c372" fill="none">
        <path
          d="M47 162Q109 190 173 162"
          strokeDasharray="4 3"
          strokeWidth="3"
        />
        <path
          d="M74 62Q109 72 146 62M111 64Q174 7 161 58Q151 83 111 64Q39 9 59 63Q69 78 111 64Q92 98 72 106M111 64Q136 74 152 105"
          strokeWidth="9"
        />
      </g>
      <text x="110" y="149" textAnchor="middle" fill="#ffdf93" fontSize="50">
        {themes[theme].mark}
      </text>
      <g fill="#ffd995" fontSize="22">
        <text x="20" y="65">
          ✦
        </text>
        <text x="175" y="36">
          ✧
        </text>
        <text x="152" y="141">
          ✦
        </text>
      </g>
    </svg>
  );
}
class Boundary extends Component<
  { children: ReactNode; fail: () => void },
  { bad: boolean }
> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.bad ? null : this.props.children;
  }
}
export function Bag({
  theme,
  playing,
  fail,
}: {
  theme: Theme;
  playing: boolean;
  fail: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [web, enable] = useState(false),
    [ready, set] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (
        entry.isIntersecting &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        observer.disconnect();
        const gl = document.createElement("canvas").getContext("webgl2");
        if (gl) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          enable(true);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function fallback() {
    enable(false);
    set(false);
    fail();
  }
  return (
    <div
      ref={ref}
      className={"stage " + (playing ? "play" : "")}
      style={vars(theme)}
    >
      {!ready && <FlatBag theme={theme} />}
      {web && (
        <Boundary fail={fallback}>
          <Scene
            playing={playing}
            theme={theme}
            ready={() => set(true)}
            fail={fallback}
          />
        </Boundary>
      )}
      <div className="dust" aria-hidden>
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={
              {
                "--x": ((i * 47) % 100) + "%",
                "--y": ((i * 37) % 95) + "%",
                "--d": i * 0.13 + "s",
              } as CSSProperties
            }
          >
            {i % 4 ? "✦" : themes[theme].mark}
          </i>
        ))}
      </div>
      {playing && (
        <div className="paper" aria-hidden>
          ♥
        </div>
      )}
    </div>
  );
}
