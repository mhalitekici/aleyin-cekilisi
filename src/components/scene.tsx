"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import * as T from "three";
import { useMemo, useRef } from "react";
import { themes, type Theme } from "@/lib/model";
const tau = 2 * Math.PI;
function surface() {
  const profile = new T.CatmullRomCurve3(
    [
      [0.02, -1.1],
      [0.78, -1.09],
      [1.02, -0.99],
      [1.14, -0.62],
      [1.02, -0.14],
      [0.73, 0.24],
      [0.45, 0.5],
      [0.44, 0.63],
      [0.58, 0.82],
      [0.72, 1.08],
      [0.65, 1.1],
      [0.5, 0.87],
      [0.33, 0.64],
      [0.01, 0.52],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  );
  const geo = new T.PlaneGeometry(1, 1, 144, 86),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = ((i % 145) / 144) * tau,
      t = Math.floor(i / 145) / 86;
    const { x, y } = profile.getPoint(t);
    const folds =
      (0.042 * Math.sin(11 * a + 1.9 * y) +
        0.018 * Math.cos(20 * a - y) +
        0.034 * Math.sin(7 * a + 2 * y)) *
      (0.55 + Math.abs(y + 0.35));
    const r = x * (1 + folds + 0.014 * Math.sin(a * 4 - y));
    pos.setXYZ(
      i,
      Math.sin(a) * r,
      y +
        Math.max(y - 0.69, 0) * 0.26 * Math.sin(a * 7) +
        0.014 * Math.sin(6 * a) * x,
      Math.cos(a) * r * 0.9,
    );
  }
  geo.computeVertexNormals();
  return geo;
}
const gold = { color: "#ffbf5a", metalness: 0.42, roughness: 0.32 };
function Ribbon({ points, width }: { points: number[][]; width: number }) {
  const geometry = useMemo(() => {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
    );
    const g = new T.PlaneGeometry(1, 1, 8, 56);
    for (let i = 0; i < g.attributes.position.count; i++) {
      const t = Math.floor(i / 9) / 56,
        u = (i % 9) / 8 - 0.5,
        p = curve.getPoint(t),
        d = curve.getTangent(t);
      p.addScaledVector(
        new T.Vector3(-d.y, d.x, 0.3 * Math.cos(t * 6)).normalize(),
        width * u,
      );
      g.attributes.position.setXYZ(i, p.x, p.y, p.z - 0.14 * u * u);
    }
    g.computeVertexNormals();
    return g;
  }, [points, width]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial {...gold} side={T.DoubleSide} />
    </mesh>
  );
}
function Sack({ theme, playing }: { theme: Theme; playing: boolean }) {
  const fabric = useMemo(() => surface(), []);
  const group = useRef<T.Group>(null!),
    bow = useRef<T.Group>(null!),
    start = useRef<number | null>(null);
  const star = useMemo(() => {
    const s = new T.Shape();
    for (let i = 0; i <= 16; i++) {
      const a = (tau * i) / 16,
        r = i % 2 ? 0.25 : i % 4 ? 0.62 : 1;
      s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    return s;
  }, []);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    if (playing) start.current ??= t;
    else start.current = null;
    const f = start.current === null ? 0 : t - start.current;
    const shake = Math.sin(Math.min(1, f / 2.25) * Math.PI);
    const jump = Math.sin(
      Math.min(1, Math.max(0, (f - 1.68) / 0.66)) * Math.PI,
    );
    group.current.rotation.set(
      0.04 + Math.sin(t) * 0.03,
      Math.sin(t * 0.72) * 0.18 + shake * 0.24 * Math.sin(f * 18),
      shake * 0.28 * Math.sin(21 * f),
    );
    group.current.position.set(
      shake * 0.22 * Math.sin(f * 21),
      0.05 * Math.sin(t * 1.8) +
        jump * 0.35 -
        0.085 * Math.min(1, Math.max(0, f - 2)),
      0,
    );
    group.current.scale.y = 1 + shake * 0.06 * Math.sin(f * 22);
    bow.current.rotation.z = 0.16 * shake * Math.sin(21 * f - 1.1);
    bow.current.scale.setScalar(
      1 + Math.min(1, Math.max(0, f - 1.8) * 2) * 0.16,
    );
    camera.position.z = 5.6 - 0.3 * Math.min(1, f) + 0.07 * Math.cos(t);
  });
  return (
    <group ref={group}>
      <mesh geometry={fabric}>
        <meshPhysicalMaterial
          color={themes[theme].bag}
          roughness={0.88}
          sheen={1}
          sheenColor="#ffbea3"
          sheenRoughness={0.65}
          side={T.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 1, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.46, 48]} />
        <meshBasicMaterial color="#ffdc91" />
      </mesh>
      <pointLight
        position={[0, 1.21, 0]}
        color="#ffb231"
        intensity={2.2}
        distance={1.8}
      />
      <mesh position={[0, 0.58, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.462, 0.074, 12, 80]} />
        <meshStandardMaterial {...gold} />
      </mesh>
      <group ref={bow} position={[0, 0.56, 0.52]}>
        {[-1, 1].map((sign) => (
          <group key={sign} scale-x={sign}>
            <Ribbon
              points={[
                [0, 0, 0],
                [0.47, 0.27, -0.13],
                [0.65, 0.16, -0.06],
                [0.61, -0.05, 0.03],
                [0.32, -0.05, 0.08],
                [0, 0.02, 0.04],
              ]}
              width={0.18}
            />
            <Ribbon
              points={[
                [0.02, 0, 0.02],
                [0.32, -0.22, 0.13],
                [0.49, -0.49, 0.21],
                [0.65, -0.68, 0.36],
                [0.59, -0.89, 0.46],
              ]}
              width={0.18}
            />
          </group>
        ))}
        <mesh position={[0, 0, 0.13]} scale={[1, 0.86, 0.7]}>
          <sphereGeometry args={[0.15, 32, 24]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      </group>
      {[
        [0, -0.45, 1.105, 0.26],
        [-0.33, -0.15, 0.98, 0.08],
        [0.36, -0.22, 1, 0.09],
        [-0.41, -0.65, 1.04, 0.08],
        [0.44, -0.59, 1.03, 0.08],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={s}>
          <shapeGeometry args={[star]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      ))}
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i * tau) / 48;
        return (
          <mesh
            key={i}
            position={[1.115 * Math.sin(a), -0.865, 0.995 * Math.cos(a)]}
            rotation={[0, a, 0.38]}
            scale={[0.055, 0.016, 0.02]}
          >
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial {...gold} />
          </mesh>
        );
      })}
    </group>
  );
}
export default function Scene({
  theme,
  playing,
  ready,
  fail,
}: {
  theme: Theme;
  playing: boolean;
  ready: () => void;
  fail: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.65]}
      camera={{ position: [0, 0.53, 5.6], fov: 31 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", fail, {
          once: true,
        });
        ready();
      }}
    >
      <hemisphereLight args={["#fff2dc", "#e292ae", 1.2]} />
      <directionalLight position={[-3, 4, 4]} intensity={2.4} />
      <directionalLight position={[3, 1, -2]} color="#ffb885" intensity={4} />
      <Sack playing={playing} theme={theme} />
    </Canvas>
  );
}
