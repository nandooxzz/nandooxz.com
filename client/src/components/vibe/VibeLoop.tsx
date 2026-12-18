import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * nando vibing com o Bro: loop de 13,7 s renderizado da cena do esquete (plano aberto, Modo Verde, polido).
 * Vídeo mudo em vez de GIF: mesmo comportamento (toca sozinho, em loop), com qualidade de vídeo e ~0,7 MB.
 */
export function VibeLoop({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React não escreve o atributo "muted" no HTML; sem ele, Safari/iOS e alguns Chrome bloqueiam o autoplay
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");

    let onScreen = true;
    const tryPlay = () => {
      if (onScreen && v.paused) v.play().catch(() => {});
    };
    // se o navegador ainda bloquear (ex.: iPhone em modo economia), começa no primeiro toque, clique ou rolagem
    const kick = () => tryPlay();
    const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, kick, { passive: true }));
    v.addEventListener("canplay", tryPlay);

    // pausa fora da tela para não gastar bateria
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) tryPlay();
      else v.pause();
    });
    io.observe(v);
    tryPlay();

    return () => {
      io.disconnect();
      v.removeEventListener("canplay", tryPlay);
      events.forEach((e) => window.removeEventListener(e, kick));
    };
  }, []);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius)] border border-[#00FF1D]/60 bg-black shadow-[0_0_24px_rgba(0,255,29,0.25)]",
        className,
      )}
    >
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover object-[50%_28%]"
        poster="/vibe/vibe-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-label="nando and the bro vibing to a beat at their desks"
      >
        <source src="/vibe/vibe-loop.webm" type="video/webm" />
        <source src="/vibe/vibe-loop.mp4" type="video/mp4" />
      </video>
      <span className="pointer-events-none absolute left-2 top-2 rounded-md border border-[#00FF1D]/70 bg-black/55 px-1.5 py-0.5 font-mono text-[10px] sm:left-3 sm:top-3 sm:px-2 sm:text-[11px] lowercase text-[#00FF1D] shadow-[0_0_10px_rgba(0,255,29,0.35)]">
        nando &amp; the bro · cooking
      </span>
    </div>
  );
}
