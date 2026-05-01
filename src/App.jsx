import React, { useMemo, useState } from "react";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function makeSeededRandom(seed) {
  let value = seed;
  return function random() {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function generateTower({ height, radius, twist, sway, density, randomness, seed }) {
  const levels = Math.round(density);
  const rand = makeSeededRandom(seed);
  const points = [];
  const centerX = 260;
  const baseY = 690;
  const maxTowerHeight = 610;
  const verticalScale = maxTowerHeight / 100;

  for (let i = 0; i < levels; i += 1) {
    const t = i / Math.max(1, levels - 1);
    const y = baseY - height * verticalScale * t;
    const centerOffset = Math.sin(t * Math.PI * 2.4) * sway * 0.55;
    const taper = 1 - t * 0.32;
    const breathing = 1 + Math.sin(t * Math.PI * 5) * randomness * 0.16;
    const layerRadius = radius * taper * breathing;
    const rotation = (twist * i * Math.PI) / 180;

    const layer = [];
    for (let j = 0; j < 3; j += 1) {
      const angle = rotation + (j * Math.PI * 2) / 3;
      const noiseX = (rand() - 0.5) * randomness * radius * 0.55;
      const noiseY = (rand() - 0.5) * randomness * 28;
      const perspective = 0.64 + Math.sin(angle) * 0.16;
      const x = centerX + centerOffset + Math.cos(angle) * layerRadius * perspective + noiseX;
      const zDepth = Math.sin(angle) * layerRadius;
      layer.push({ x, y: y + noiseY, depth: zDepth, level: i, index: j });
    }
    points.push(layer);
  }

  const edges = [];

  for (let i = 0; i < levels; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      edges.push([points[i][j], points[i][(j + 1) % 3], "ring"]);
    }
  }

  for (let i = 0; i < levels - 1; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      edges.push([points[i][j], points[i + 1][j], "vertical"]);
      edges.push([points[i][j], points[i + 1][(j + 1) % 3], "diagonal"]);
      if (i % 2 === 0) {
        edges.push([points[i][j], points[i + 1][(j + 2) % 3], "cross"]);
      }
    }
  }

  for (let i = 0; i < levels - 2; i += 1) {
    if (i % 2 === 1) {
      for (let j = 0; j < 3; j += 1) {
        edges.push([points[i][j], points[i + 2][(j + 1) % 3], "long"]);
      }
    }
  }

  return { points: points.flat(), edges };
}

function Slider({ label, value, min, max, step = 1, unit = "", onChange }) {
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2 rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-stone-200/70 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-medium text-stone-800">{label}</div>
          <div className="text-xs text-stone-500">{value}{unit}</div>
        </div>
        <div className="min-w-14 rounded-full bg-stone-900 px-3 py-1 text-center text-xs text-white">
          {Math.round(percent)}%
        </div>
      </div>
      <input
        aria-label={label}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-stone-200 accent-stone-900"
      />
    </div>
  );
}

export default function ParametricStickTowerApp() {
  const [params, setParams] = useState({
    height: 86,
    radius: 92,
    twist: 38,
    sway: 42,
    density: 11,
    randomness: 0.34,
    seed: 17,
  });

  const tower = useMemo(() => generateTower(params), [params]);

  const update = (key, value) => {
    setParams((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    setParams({ height: 86, radius: 92, twist: 38, sway: 42, density: 11, randomness: 0.34, seed: 17 });
  };

  const randomize = () => {
    const nextSeed = Math.floor(Math.random() * 10000) + 1;
    setParams({
      height: Math.round(70 + Math.random() * 25),
      radius: Math.round(60 + Math.random() * 55),
      twist: Math.round(12 + Math.random() * 68),
      sway: Math.round(10 + Math.random() * 72),
      density: Math.round(7 + Math.random() * 8),
      randomness: Number((0.12 + Math.random() * 0.58).toFixed(2)),
      seed: nextSeed,
    });
  };

  const saveImage = () => {
    const svg = document.getElementById("tower-svg");
    if (!svg) return;

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "parametric-stick-tower.svg";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#fff7ed_0,#fafaf9_40%,#e7e5e4_100%)] p-4 text-stone-900 md:p-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="overflow-hidden rounded-[2rem] bg-white/75 shadow-xl ring-1 ring-stone-200 backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 p-5 md:p-6">
            <div>
              <div className="mb-2 inline-flex rounded-full bg-stone-900 px-3 py-1 text-xs tracking-wide text-white">
                Parametric Stick Tower
              </div>
              <h1 className="text-2xl font-semibold tracking-tight md:text-4xl">參數竹籤塔生成器</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 md:text-base">
                將手作竹籤塔的節點、桿件、扭轉與斜撐規則轉譯為可互動的參數系統。拉動滑桿，觀察同一套構造規則如何生成不同的塔型。
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={randomize}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:scale-[1.02]"
              >
                <span aria-hidden="true">✦</span> 隨機生成
              </button>
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-800 shadow-sm ring-1 ring-stone-200 transition hover:scale-[1.02]"
              >
                <span aria-hidden="true">↺</span> 重設
              </button>
            </div>
          </div>

          <div className="relative aspect-[3/4] min-h-[520px] bg-gradient-to-b from-stone-50 to-stone-100 md:min-h-[720px]">
            <svg
              id="tower-svg"
              viewBox="0 0 520 740"
              className="h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="stick" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#fff7df" />
                  <stop offset="1" stopColor="#d6a75f" />
                </linearGradient>
                <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="6" stdDeviation="6" floodOpacity="0.12" />
                </filter>
              </defs>

              <rect x="0" y="0" width="520" height="740" fill="transparent" />
              <g opacity="0.35">
                {Array.from({ length: 12 }).map((_, i) => (
                  <line key={`grid-h-${i}`} x1="40" x2="480" y1={95 + i * 48} y2={95 + i * 48} stroke="#d6d3d1" strokeWidth="0.8" />
                ))}
                {Array.from({ length: 9 }).map((_, i) => (
                  <line key={`grid-v-${i}`} y1="70" y2="700" x1={68 + i * 48} x2={68 + i * 48} stroke="#d6d3d1" strokeWidth="0.8" />
                ))}
              </g>

              <g filter="url(#softShadow)">
                {tower.edges
                  .slice()
                  .sort((a, b) => (a[0].depth + a[1].depth) - (b[0].depth + b[1].depth))
                  .map(([a, b, type], index) => {
                    const avgDepth = (a.depth + b.depth) / 2;
                    const opacity = clamp(0.46 + avgDepth / 220, 0.28, 0.95);
                    const width = type === "long" ? 3.1 : type === "ring" ? 3.8 : 3.4;
                    return (
                      <line
                        key={`${type}-${index}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="url(#stick)"
                        strokeWidth={width}
                        strokeLinecap="round"
                        opacity={opacity}
                      />
                    );
                  })}

                {tower.points
                  .slice()
                  .sort((a, b) => a.depth - b.depth)
                  .map((point, index) => {
                    const size = clamp(5.8 + point.depth / 80, 4.8, 8.5);
                    return (
                      <g key={`node-${index}`} transform={`translate(${point.x} ${point.y})`}>
                        <circle r={size + 3} fill="#fecdd3" opacity="0.65" />
                        <circle r={size} fill="#fb7185" opacity="0.95" />
                        <path d={`M ${-size - 2} 0 H ${size + 2} M 0 ${-size - 2} V ${size + 2}`} stroke="#fff1f2" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
                      </g>
                    );
                  })}
              </g>

              <text x="26" y="716" fill="#78716c" fontSize="12">
                Height {params.height} · Radius {params.radius} · Twist {params.twist}° · Sway {params.sway} · Density {params.density}
              </text>
            </svg>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-[2rem] bg-white/80 p-5 shadow-xl ring-1 ring-stone-200 backdrop-blur md:p-6">
            <h2 className="text-xl font-semibold">互動參數</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              展場觀眾可透過手機調整塔的比例、扭轉與構造密度。建議用 QR Code 連到此頁面，讓每個人生成自己的版本。
            </p>

            <div className="mt-5 grid gap-3">
              <Slider label="塔高 Height" value={params.height} min={48} max={100} onChange={(v) => update("height", v)} />
              <Slider label="開展寬度 Radius" value={params.radius} min={36} max={125} onChange={(v) => update("radius", v)} />
              <Slider label="扭轉程度 Twist" value={params.twist} min={0} max={90} unit="°" onChange={(v) => update("twist", v)} />
              <Slider label="彎曲幅度 Sway" value={params.sway} min={0} max={90} onChange={(v) => update("sway", v)} />
              <Slider label="結構密度 Density" value={params.density} min={5} max={16} onChange={(v) => update("density", v)} />
              <Slider label="手作不規則 Randomness" value={params.randomness} min={0} max={0.8} step={0.01} onChange={(v) => update("randomness", v)} />
            </div>
          </section>

          <section className="rounded-[2rem] bg-stone-900 p-5 text-white shadow-xl md:p-6">
            <button
              onClick={saveImage}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-medium text-stone-900 transition hover:scale-[1.01]"
            >
              <span aria-hidden="true">↓</span> 下載目前塔型 SVG
            </button>
          </section>

          <section className="rounded-[2rem] bg-white/70 p-5 shadow-sm ring-1 ring-stone-200 backdrop-blur md:p-6">
            <h2 className="text-lg font-semibold">作品說明</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              本互動作品以竹籤塔的手作模型為原型，抽取其中的節點、桿件、三角桁架、扭轉與斜撐規則，轉化為可被觀眾操作的生成系統。作品將「觀看模型」轉變為「參與生成」，讓每位觀眾都能透過參數調整形成不同的結構表情。
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
