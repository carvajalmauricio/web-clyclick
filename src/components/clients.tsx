"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const clients = [
  { logo: "c7-calisthenics", name: "C7 Calisthenics Project", width: 208, height: 198 },
  { logo: "quinta-maria-eugenia", name: "Quinta María Eugenia", width: 600, height: 600, fullBleed: true },
  { logo: "dental", name: "Consultorio Dental", width: 561, height: 259 },
  { logo: "carthings", name: "Carthings Ingeniería Automotriz", width: 600, height: 600 },
  { logo: "audifcontjl", name: "Audifcontjl Consultorio Integral", width: 600, height: 600 },
  { logo: "bid-go", name: "BID-GO", width: 400, height: 600 },
  { logo: "river-paradise", name: "River Paradise Hostería", width: 600, height: 600, fullBleed: true },
  { logo: "club-fisioterapia", name: "FisioClub · Fisioterapia a Domicilio", width: 468, height: 200, purple: true },
  { logo: "dra-ximena-rios", name: "Dra. Ximena Ríos", width: 296, height: 161, nameBelow: true },
];

const controls = [
  { label: "Cliente anterior", direction: -1, Icon: ChevronLeft },
  { label: "Cliente siguiente", direction: 1, Icon: ChevronRight },
] as const;

function move(list: HTMLUListElement | null, direction: -1 | 1) {
  const first = list?.children[0];
  const second = list?.children[1];
  if (!list || !first || !second) return;

  const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  const end = list.scrollWidth - list.clientWidth;
  const atEdge = direction < 0 ? list.scrollLeft <= 1 : list.scrollLeft >= end - 1;
  const left = atEdge ? (direction < 0 ? end : 0) : list.scrollLeft + direction * step;

  list.scrollTo({ left });
}

export function Clients() {
  const track = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(hover: hover)");
    const timer = window.setInterval(() => {
      const list = track.current;
      if (!list || document.hidden || reducedMotion.matches) return;
      if (list.matches(":focus-visible") || (hover.matches && list.matches(":hover"))) return;

      const { top, bottom } = list.getBoundingClientRect();
      if (bottom > 0 && top < window.innerHeight) move(list, 1);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      id="clientes"
      aria-labelledby="clientes-titulo"
      className="scroll-mt-24 bg-violet-50"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2
          id="clientes-titulo"
          className="text-center font-display text-3xl font-bold text-brand sm:text-4xl"
        >
          Algunos de nuestros clientes
        </h2>
        <ul
          ref={track}
          id="clientes-carrusel"
          tabIndex={0}
          aria-label="Logos de clientes"
          data-paused={paused}
          className="clients-track mt-8 grid snap-x snap-mandatory auto-cols-[50%] grid-flow-col overflow-x-auto rounded-2xl py-4 [scrollbar-width:none] motion-safe:scroll-smooth sm:auto-cols-[33.333%] lg:auto-cols-[20%]"
        >
          {clients.map(({ logo, name, width, height, fullBleed, purple, nameBelow }, index) => (
            <li key={logo} className="flex snap-start justify-center px-2 sm:px-4">
              <div
                className={`client-logo-float isolate flex aspect-square w-full max-w-44 flex-col items-center justify-center overflow-hidden rounded-full border border-violet-200 shadow-md shadow-violet-900/10 ${purple ? "bg-[#464581]" : "bg-white"}`}
                style={{ animationDelay: `-${index * 0.55}s` }}
              >
                <Image
                  src={`/logos/clientes/${logo}.webp`}
                  alt={nameBelow ? "" : name}
                  width={width}
                  height={height}
                  className={
                    purple
                      ? "h-auto w-[92%]"
                      : fullBleed
                        ? "size-full object-cover"
                        : nameBelow
                          ? "h-auto w-3/5"
                          : "size-[80%] object-contain"
                  }
                />
                {nameBelow && (
                  <span className="mt-1 max-w-[84%] text-center font-display text-xs font-bold leading-tight text-brand sm:text-sm">
                    {name}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-center gap-3">
          {controls.map(({ label, direction, Icon }) => (
            <button
              key={direction}
              type="button"
              aria-label={label}
              aria-controls="clientes-carrusel"
              onClick={() => move(track.current, direction)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-violet-200 bg-white text-brand transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <Icon className="size-5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            aria-label={paused ? "Reanudar carrusel" : "Pausar carrusel"}
            aria-controls="clientes-carrusel"
            onClick={() => setPaused(!paused)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-violet-200 bg-white text-brand transition-colors hover:border-primary hover:bg-primary hover:text-white motion-reduce:hidden"
          >
            {paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
