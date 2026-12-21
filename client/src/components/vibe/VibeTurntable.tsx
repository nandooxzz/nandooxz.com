import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// nando e o Bro nas mesas, em 3D: gira sozinho, arrastar gira, tocar num deles faz ele reagir.
// O three.js só é baixado quando o componente monta. Sem WebGL, o canvas some e fica só o card de links.
export function VibeTurntable({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(() => !hasWebGL());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (fallback) return;
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    let handle: { dispose: () => void; setActive: (on: boolean) => void } | null = null;
    let cancelled = false;
    let onScreen = true;
    const sync = () => handle?.setActive(onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(wrap);
    document.addEventListener("visibilitychange", sync);
    const onLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    import("./turntable/scene")
      .then(({ createTurntable }) => {
        if (cancelled) return;
        handle = createTurntable(canvas, () => !cancelled && setReady(true));
        sync();
      })
      .catch(() => !cancelled && setFallback(true));

    return () => {
      cancelled = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", onLost);
      handle?.dispose();
    };
  }, [fallback]);

  if (fallback) return null;

  return (
    <div
      ref={wrapRef}
      className={cn(
        // fundo transparente e sem borda: os personagens ficam direto sobre o fundo do site
        "relative",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        role="img"
        aria-label="nando and the bro at their desks, in 3D. Drag to spin, tap one of them to make them react."
      />
      {/* <span className="pointer-events-none absolute left-2 top-2 rounded-md border border-[#00FF1D]/70 bg-black/55 px-1.5 py-0.5 font-mono text-[10px] lowercase text-[#00FF1D] sm:left-3 sm:top-3 sm:px-2 sm:text-[11px]">
        nando &amp; the bro · cooking
      </span> */}
      <span className="pointer-events-none absolute bottom-2 right-2 font-mono text-[10px] lowercase text-[#00FF1D]/50 sm:bottom-3 sm:right-3">
        drag to spin
      </span>
    </div>
  );
}
