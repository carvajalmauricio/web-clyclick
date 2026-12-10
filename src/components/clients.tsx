"use client";

import Image from "next/image";
import { animate, AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

const clients = [
  { logo: "c7-calisthenics", name: "C7 Calisthenics Project", description: "Entrenamiento de calistenia.", width: 208, height: 198, href: "https://www.c7calisthenics.com/" },
  {
    logo: "quinta-maria-eugenia",
    name: "Quinta María Eugenia",
    description: "Mishki Tap, aplicación para la administración del restaurante.",
    width: 600,
    height: 600,
    fullBleed: true,
    screenshot: {
      src: "/proyectos/quinta-maria-eugenia-menu.webp",
      alt: "Menú de ceviches de Quinta María Eugenia en Mishki Tap",
      width: 1533,
      height: 652,
    },
  },
  {
    logo: "dental",
    name: "JVDental",
    description: "Aplicación para administración odontológica.",
    width: 561,
    height: 259,
    screenshot: {
      src: "/proyectos/jvdental-agenda.webp",
      alt: "Vista de la agenda semanal en JVDental",
      width: 1520,
      height: 373,
    },
  },
  { logo: "carthings", name: "Carthings Ingeniería Automotriz", description: "Desarrollo de perfil de negocio en Go Clyclick.", width: 600, height: 600, href: "https://go.clyclick.online/carthings" },
  { logo: "audifcontjl", name: "Audifcontjl Consultorio Integral", description: "Digitalización de datos y creación de contenido con inteligencia artificial.", width: 600, height: 600 },
  { logo: "bid-go", name: "BID-GO", description: "Aplicación de comercio electrónico para subastas en Estados Unidos, desarrollada para iOS y Android.", width: 400, height: 600, sitePending: true },
  { logo: "river-paradise", name: "River Paradise Hostería", description: "Proveemos y damos mantenimiento a su infraestructura tecnológica.", width: 600, height: 600, fullBleed: true },
  { logo: "club-fisioterapia", name: "FisioClub · Fisioterapia a Domicilio", description: "Desarrollamos su sitio web y proveemos su infraestructura tecnológica.", width: 468, height: 200, purple: true, href: "https://fisioclubquito.com/" },
  { logo: "dra-ximena-rios", name: "Dra. Ximena Ríos", description: "Desarrollamos una aplicación para gestionar las citas de su consultorio.", width: 296, height: 161, nameBelow: true, href: "https://citas.draximenarios.com/" },
  {
    logo: "hugo-andres-sanchez",
    name: "Hugo Andrés Sánchez · Ingeniero Civil",
    description: "Digitalizamos sus datos y desarrollamos una solución a medida para generar documentos.",
    width: 287,
    height: 160,
  },
];

const controls = [
  { label: "Cliente anterior", direction: -1, Icon: ChevronLeft },
  { label: "Cliente siguiente", direction: 1, Icon: ChevronRight },
] as const;

const advanceInterval = 3000;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getServerReducedMotion() {
  return false;
}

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
  const scrollSnapType = list.style.scrollSnapType;
  list.style.scrollSnapType = "none";

  const animation = animate(list.scrollLeft, left, {
    duration: 0.42,
    ease: "easeInOut",
    onUpdate: (position) => {
      list.scrollLeft = position;
    },
    onComplete: () => {
      list.style.scrollSnapType = scrollSnapType;
    },
  });

  return () => {
    animation.stop();
    list.style.scrollSnapType = scrollSnapType;
  };
}

export function Clients() {
  const track = useRef<HTMLUListElement>(null);
  const interactiveContent = useRef<HTMLDivElement>(null);
  const nextAdvance = useRef(0);
  const mouseOver = useRef(false);
  const touchSelection = useRef<number | null>(null);
  const scrollTimer = useRef<number | undefined>(undefined);
  const stopScroll = useRef<(() => void) | undefined>(undefined);
  const [selected, setSelected] = useState<number | null>(null);
  const [position, setPosition] = useState({ first: 0, scroll: 0, step: 0, width: 0 });
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
    getServerReducedMotion,
  );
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
      stopScroll.current?.();
      window.clearTimeout(scrollTimer.current);
    };
  }, []);

  useEffect(() => {
    function dismissTouchSelection(event: PointerEvent) {
      if (touchSelection.current === null || interactiveContent.current?.contains(event.target as Node)) return;
      touchSelection.current = null;
      nextAdvance.current = Date.now() + advanceInterval;
      setSelected(null);
    }

    document.addEventListener("pointerdown", dismissTouchSelection);
    nextAdvance.current = Date.now() + advanceInterval;
    const timer = window.setInterval(() => {
      const list = track.current;
      if (!list || document.hidden) return;

      const { top, bottom } = list.getBoundingClientRect();
      const interacting = mouseOver.current || touchSelection.current !== null ||
        interactiveContent.current?.querySelector(":focus-visible");
      if (interacting || bottom <= 0 || top >= window.innerHeight) {
        nextAdvance.current = Date.now() + advanceInterval;
        return;
      }
      if (Date.now() >= nextAdvance.current) {
        nextAdvance.current = Date.now() + advanceInterval;
        stopScroll.current?.();
        stopScroll.current = move(list, 1);
      }
    }, 200);

    return () => {
      document.removeEventListener("pointerdown", dismissTouchSelection);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <section
      id="clientes"
      aria-labelledby="clientes-titulo"
      className="scroll-mt-24 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2
          id="clientes-titulo"
          className="text-center font-display text-3xl font-bold text-brand sm:text-4xl"
        >
          Algunos de nuestros clientes
        </h2>
        <div
          ref={interactiveContent}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") mouseOver.current = true;
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "mouse") return;
            mouseOver.current = false;
            nextAdvance.current = Date.now() + advanceInterval;
            if (touchSelection.current === null && !event.currentTarget.querySelector(":focus-visible")) {
              setSelected(null);
            }
          }}
          onBlur={(event) => {
            if (touchSelection.current === null && !event.currentTarget.contains(event.relatedTarget)) {
              setSelected(null);
            }
          }}
        >
          <ul
            ref={track}
            id="clientes-carrusel"
            tabIndex={0}
            onPointerDown={() => stopScroll.current?.()}
            onScroll={(event) => {
              const list = event.currentTarget;
              nextAdvance.current = Date.now() + advanceInterval;
              window.clearTimeout(scrollTimer.current);
              scrollTimer.current = window.setTimeout(() => {
                scrollTimer.current = undefined;
                const hoveredLogo = mouseOver.current ? list.querySelector("button:hover") : null;
                const focusedLogo = list.querySelector("button:focus-visible");
                const currentLogo = hoveredLogo ?? focusedLogo;
                const currentIndex = Array.from(list.children).findIndex((item) => item.contains(currentLogo));
                touchSelection.current = null;
                setSelected(currentIndex >= 0 ? currentIndex : null);
                updatePosition(list);
              }, 110);
            }}
            aria-label="Logos de clientes"
            className="clients-track mt-8 grid snap-x snap-mandatory auto-cols-[33.333%] grid-flow-col overflow-x-auto rounded-2xl py-4 [scrollbar-width:none] lg:auto-cols-[20%]"
          >
            {clients.map(({ logo, name, width, height, fullBleed, purple, nameBelow }, index) => (
              <li key={logo} className="flex snap-start justify-center px-1.5 sm:px-4">
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={active === index}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse" && scrollTimer.current === undefined) {
                      setSelected(index);
                    }
                  }}
                  onPointerDown={(event) => event.preventDefault()}
                  onFocus={() => setSelected(index)}
                  onClick={(event) => {
                    nextAdvance.current = Date.now() + advanceInterval;
                    window.clearTimeout(scrollTimer.current);
                    scrollTimer.current = undefined;
                    if (track.current) updatePosition(track.current);
                    if ("pointerType" in event.nativeEvent && event.nativeEvent.pointerType === "touch") {
                      touchSelection.current = touchSelection.current === index ? null : index;
                      setSelected(touchSelection.current);
                      return;
                    }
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
            <div
              style={{ "--client-anchor": `${anchor}cqw` } as CSSProperties}
              className="client-message relative col-start-1 row-start-1 self-start pt-3"
            >
              <span aria-hidden="true" className="client-message-tail absolute top-1.5 size-4 rotate-45 border-l border-t border-violet-200 bg-white" />
              <div className="rounded-2xl border border-violet-200 bg-white px-5 py-3 text-brand">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={client.logo}
                    initial={{ height: 0 }}
                    animate={{
                      height: "auto",
                      transition: { duration: reducedMotion ? 0.16 : 0.32, ease: "easeOut" },
                    }}
                    exit={{
                      height: 0,
                      transition: { duration: reducedMotion ? 0.2 : 0.4, ease: "easeInOut" },
                    }}
                    data-has-screenshot={client.screenshot ? true : undefined}
                    className="overflow-hidden"
                  >
                      <p className="font-display font-bold">{client.name}</p>
                      <p className="mt-1 text-sm text-slate-600">{client.description}</p>
                      {client.href && (
                        <a
                          href={client.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
                        >
                          Ver sitio →
                        </a>
                      )}
                      {client.sitePending && !client.href && (
                        <button type="button" disabled className="mt-2 min-h-11 cursor-not-allowed text-sm font-semibold text-slate-600">
                          Ir al sitio · Próximamente
                        </button>
                      )}
                      {client.screenshot && (
                        <Image
                          src={client.screenshot.src}
                          alt={client.screenshot.alt}
                          width={client.screenshot.width}
                          height={client.screenshot.height}
                          className="mt-3 h-auto w-full rounded-lg border border-violet-100"
                        />
                      )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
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
                nextAdvance.current = Date.now() + advanceInterval;
                touchSelection.current = null;
                setSelected(null);
                stopScroll.current?.();
                stopScroll.current = move(track.current, direction);
              }}
              className="inline-flex size-11 items-center justify-center rounded-full border border-violet-200 bg-white text-brand transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <Icon className="size-5" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
