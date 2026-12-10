"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { wa } from "@/lib/site";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const clients = [
  { logo: "c7-calisthenics", name: "C7 Calisthenics Project", description: "Entrenamiento de calistenia.", width: 208, height: 198 },
  { logo: "quinta-maria-eugenia", name: "Quinta María Eugenia", description: "Conoce los servicios de la quinta.", width: 600, height: 600, fullBleed: true },
  { logo: "dental", name: "Consultorio Dental", description: "Atención odontológica.", width: 561, height: 259 },
  { logo: "carthings", name: "Carthings Ingeniería Automotriz", description: "Servicios de ingeniería automotriz.", width: 600, height: 600 },
  { logo: "audifcontjl", name: "Audifcontjl Consultorio Integral", description: "Auditoría, finanzas, contabilidad y tributación.", width: 600, height: 600 },
  { logo: "bid-go", name: "BID-GO", description: "Proyecto de subastas.", width: 400, height: 600 },
  { logo: "river-paradise", name: "River Paradise Hostería", description: "Hostería y alojamiento.", width: 600, height: 600, fullBleed: true },
  { logo: "club-fisioterapia", name: "FisioClub · Fisioterapia a Domicilio", description: "Servicio de fisioterapia a domicilio.", width: 468, height: 200, purple: true, href: "https://fisioclubquito.com/" },
  { logo: "dra-ximena-rios", name: "Dra. Ximena Ríos", description: "Cirugía oftalmológica.", width: 296, height: 161, nameBelow: true },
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
  const index = Math.round(list.scrollLeft / step);
  const lastIndex = Math.round(end / step);
  const nextIndex = (index + direction + lastIndex + 1) % (lastIndex + 1);
  const left = nextIndex === lastIndex ? end : nextIndex * step;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  list.scrollTo({ left, behavior: reducedMotion ? "instant" : "smooth" });
}

export function Clients() {
  const track = useRef<HTMLUListElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const nextAdvance = useRef(0);
  const mouseInside = useRef(false);
  const scrollTimer = useRef<number | undefined>(undefined);
  const [allowReducedMotionAdvance, setAllowReducedMotionAdvance] = useState(false);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [position, setPosition] = useState({ first: 0, scroll: 0, step: 0, width: 0 });
  const reducedMotion = useReducedMotion();
  const playbackPaused = paused || (reducedMotion && !allowReducedMotionAdvance);
  const active = selected ?? position.first;
  const client = clients[active];
  const anchor = position.width
    ? Math.max(0, Math.min(100, ((active + 0.5) * position.step - position.scroll) / position.width * 100))
    : 100 / 6;

  function updatePosition(list: HTMLUListElement) {
    const step = list.firstElementChild?.getBoundingClientRect().width ?? 0;
    if (!step) return;
    setPosition({
      first: Math.min(clients.length - 1, Math.max(0, Math.round(list.scrollLeft / step))),
      scroll: list.scrollLeft,
      step,
      width: list.clientWidth,
    });
  }

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const observer = new ResizeObserver(() => updatePosition(list));
    observer.observe(list);
    return () => {
      observer.disconnect();
      window.clearTimeout(scrollTimer.current);
    };
  }, []);

  useEffect(() => {
    if (playbackPaused) return;
    nextAdvance.current = Date.now() + 4000;
    const timer = window.setInterval(() => {
      const list = track.current;
      if (!list || document.hidden) return;

      const { top, bottom } = list.getBoundingClientRect();
      const interacting = mouseInside.current || details.current?.querySelector(":focus-visible");
      if (interacting || bottom <= 0 || top >= window.innerHeight) {
        nextAdvance.current = Date.now() + 4000;
        return;
      }
      if (Date.now() >= nextAdvance.current) {
        nextAdvance.current = Date.now() + 4000;
        move(list, 1);
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, [playbackPaused]);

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
        <div
          ref={details}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") mouseInside.current = true;
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "mouse") return;
            mouseInside.current = false;
            if (!event.currentTarget.querySelector(":focus-visible")) setSelected(null);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSelected(null);
          }}
        >
          <ul
            ref={track}
            id="clientes-carrusel"
            tabIndex={0}
            onScroll={(event) => {
              const list = event.currentTarget;
              nextAdvance.current = Date.now() + 4000;
              window.clearTimeout(scrollTimer.current);
              scrollTimer.current = window.setTimeout(() => {
                setSelected(null);
                updatePosition(list);
              }, 110);
            }}
            aria-label="Logos de clientes"
            data-paused={playbackPaused}
            className="clients-track mt-8 grid snap-x snap-mandatory auto-cols-[33.333%] grid-flow-col overflow-x-auto rounded-2xl py-4 [scrollbar-width:none] lg:auto-cols-[20%]"
          >
            {clients.map(({ logo, name, width, height, fullBleed, purple, nameBelow }, index) => (
              <li key={logo} className="flex snap-start justify-center px-1.5 sm:px-4">
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={active === index}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setSelected(index);
                  }}
                  onPointerDown={(event) => event.preventDefault()}
                  onFocus={() => setSelected(index)}
                  onClick={() => {
                    nextAdvance.current = Date.now() + 4000;
                    setSelected(index);
                  }}
                  className="aspect-square w-full max-w-44 rounded-full"
                >
                  <span
                    className={`client-logo-float isolate flex size-full flex-col items-center justify-center overflow-hidden rounded-full border border-violet-200 shadow-md shadow-violet-900/10 ${purple ? "bg-[#464581]" : "bg-white"}`}
                    style={{ animationDelay: `-${index * 0.55}s` }}
                  >
                    <Image
                      src={`/logos/clientes/${logo}.webp`}
                      alt=""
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
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="relative mt-3 grid min-h-36 [container-type:inline-size]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={client.logo}
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.44, ease: [0.45, 0, 0.25, 1] }}
                style={{ "--client-anchor": `${anchor}cqw` } as CSSProperties}
                className="client-message relative col-start-1 row-start-1 self-start overflow-hidden"
              >
                <div className="relative pt-3">
                  <span aria-hidden="true" className="client-message-tail absolute top-1.5 size-4 rotate-45 border-l border-t border-violet-200 bg-white" />
                  <div className="rounded-2xl border border-violet-200 bg-white px-5 py-3 text-brand">
                    <p className="font-display font-bold">{client.name}</p>
                    <p className="mt-1 text-sm text-slate-600">{client.description}</p>
                    <a
                      href={client.href ?? wa(`Hola, quisiera información sobre ${client.name}.`)}
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
                    >
                      {client.href ? "Ver sitio" : "Consultar por WhatsApp"} →
                    </a>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-3">
          {controls.map(({ label, direction, Icon }) => (
            <button
              key={direction}
              type="button"
              aria-label={label}
              aria-controls="clientes-carrusel"
              onClick={() => {
                nextAdvance.current = Date.now() + 4000;
                move(track.current, direction);
              }}
              className="inline-flex size-11 items-center justify-center rounded-full border border-violet-200 bg-white text-brand transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <Icon className="size-5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            aria-label={playbackPaused ? "Reanudar carrusel" : "Pausar carrusel"}
            aria-controls="clientes-carrusel"
            onClick={() => {
              if (playbackPaused) setAllowReducedMotionAdvance(true);
              setPaused(!playbackPaused);
            }}
            className="inline-flex size-11 items-center justify-center rounded-full border border-violet-200 bg-white text-brand transition-colors hover:border-primary hover:bg-primary hover:text-white"
          >
            {playbackPaused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
