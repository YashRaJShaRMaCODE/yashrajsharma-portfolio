"use client";
import { useEffect, useRef } from "react";
import type { Shape } from "../scenes/body";
import type { Car, Look } from "../scenes/car";
import Scene from "./scene";

const load = () => import("../scenes/car").then((m) => m.makeCar);

/**
 * The car behind a page. `look` is where it should be now, `tall` what changes on an upright screen.
 * A new `make` number builds it again from the wire.
 */
export default function Studio({ look, tall, shape, make = 0, onTurn, poster, label }: {
  look: Partial<Look>; tall?: Partial<Look>; shape?: Shape; make?: number; onTurn?: (by: number) => void; poster: string; label: string;
}) {
  const car = useRef<Car>(null), redraw = useRef(() => {}), box = useRef<HTMLDivElement>(null);
  const at = useRef({ look, tall, shape, built: 4, x: 0, drag: null as number | null });
  const send = useRef((jump?: boolean) => {
    const a = at.current, l = { ...a.look, ...(innerWidth < innerHeight ? a.tall : {}) };
    car.current?.look({ ...l, stage: Math.min(l.stage ?? 4, a.built), turn: (l.turn ?? 0.62) + a.x * 0.1, light: a.x }, jump);
  });
  const key = JSON.stringify([look, tall]), form = JSON.stringify(shape);
  useEffect(() => { Object.assign(at.current, { look, tall }); send.current(); redraw.current(); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    at.current.shape = shape;
    const f = requestAnimationFrame(() => { if (shape) car.current?.shape(shape); redraw.current(); });
    return () => cancelAnimationFrame(f);
  }, [form]); // eslint-disable-line react-hooks/exhaustive-deps

  const build = useRef(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = performance.now(), a = at.current;
    const step = (now: number) => { a.built = Math.min(4, Math.max(0, now - from) / 850); send.current(); if (a.built < 4) requestAnimationFrame(step); };
    a.built = 0; send.current(true); step(from);
  });
  useEffect(() => { if (make > 1) build.current(); }, [make]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { at.current.x = (e.clientX / innerWidth) * 2 - 1; send.current(); } };
    const size = () => send.current();
    addEventListener("pointermove", move, { passive: true }); addEventListener("resize", size);
    return () => { removeEventListener("pointermove", move); removeEventListener("resize", size); };
  }, []);

  return (
    <div className={onTurn ? "studio turnable" : "studio"} ref={box}
      onPointerDown={onTurn && ((e) => { at.current.drag = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); })}
      onPointerMove={onTurn && ((e) => { const d = at.current.drag; if (d !== null) { onTurn((e.clientX - d) * 0.008); at.current.drag = e.clientX; } })}
      onPointerUp={onTurn && (() => { at.current.drag = null; })} onPointerCancel={onTurn && (() => { at.current.drag = null; })}>
      <Scene label={label} load={load} poster={poster} onReady={(api: Car, draw) => {
        car.current = api; redraw.current = draw;
        if (at.current.shape) api.shape(at.current.shape);
        send.current(true);
        if (make) build.current();
      }} />
    </div>
  );
}
