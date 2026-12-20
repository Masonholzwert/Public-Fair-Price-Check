"use client";

// Olli, the Preisotter mascot (website version of the app's src/olli/Olli.tsx).
//
// He only shows up where he has a job (Mason's rule: never just decoration):
//   - sleepy while something loads (OlliLoading)
//   - sad when a search finds nothing (OlliEmpty)
//   - one short action per section when a result appears:
//     taxi drives to the destination (OlliTaxi); fuel slides onto the cheapest
//     station, gym reps, parking ticket, transit stamp (OlliPerch); shopping
//     hop to the cheapest shop (OlliHop); on Home he hops onto the deals card
//     and points at today's best deal (OlliDeals).
// Each action plays ONCE when its `trigger` changes (the parts are re-mounted
// with a key), then Olli stays in his end pose.
//
// Interactive (19 Dec 2026, Mason): Olli is a button. Hover (mouse) makes him
// wave; a click/tap (or Enter/Space) replays his move and his bubble explains
// the result (`tip`). Another click (or Escape) closes the tip again.
//
// Size: base sizes × --olli-s (olli.css: bigger on tablets/desktops).
// "Reduce motion": no movement, Olli is shown straight in his end pose.
// Pictures: public/olli/*.webp, rendered from the brand SVGs.

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import "./olli.css";

const IMG = {
  sleepy: "/olli/olli-sleepy.webp",
  sad: "/olli/olli-sad.webp",
  fuel: "/olli/fuel-excited.webp",
  fuelDone: "/olli/fuel-proud.webp",
  fitness: "/olli/fitness-proud.webp",
  shopping: "/olli/shopping-happy.webp",
  shoppingDone: "/olli/shopping-excited.webp",
  parking: "/olli/parking-thinking.webp",
  parkingDone: "/olli/parking-winking.webp",
  transit: "/olli/transit-happy.webp",
  taxi: "/olli/taxi-car.webp",
};
/** Height / width of the Olli pictures (240 × 296). His feet end at about 93 % of the height. */
const RATIO = 296 / 240;
const FEET = 0.93;
/** Taxi with Olli's head (420 × 266). */
const CAR_RATIO = 266 / 420;
/** When the tip bubble pops up after a click (fraction of the action). */
const TIP_AT = 0.15;

type Trigger = string | number | null | undefined;
type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Olli's size factor, read from the CSS variable --olli-s (olli.css). */
function readScale() {
  if (typeof window === "undefined") return 1;
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--olli-s"));
  return Number.isFinite(v) && v > 0 ? v : 1;
}

/** Width of an element and Olli's size factor, kept up to date (width 0 until measured). */
function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, s: 1 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const w = Math.round(el.getBoundingClientRect().width);
      const s = readScale();
      setBox((b) => (b.w === w && b.s === s ? b : { w, s }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box.w, box.s] as const;
}

/**
 * Click/tap state: `animKey` re-mounts the action (replay), `tipOn` shows the
 * tip instead of the normal bubble, `closed` = the tip was just closed (the
 * normal bubble comes back at once). Everything resets with a new `trigger`.
 */
function useTip(trigger: Trigger) {
  const key = String(trigger);
  const [st, setSt] = useState({ key, play: 0, tip: false });
  const cur = st.key === key ? st : { key, play: 0, tip: false };
  const toggle = () => setSt(cur.tip ? { ...cur, tip: false } : { key, play: cur.play + 1, tip: true });
  return { animKey: `${key}#${cur.play}`, tipOn: cur.tip, closed: !cur.tip && cur.play > 0, toggle };
}

/** Style for something that happens at fraction `f` of a `D` ms action. */
const at = (D: number, f: number, len = 0.09): CSSProperties => ({
  animationDuration: `${Math.round(D * len)}ms`,
  animationDelay: `${Math.round(D * f)}ms`,
});

function Pic({ src, w, className = "", style }: { src: string; w: number; className?: string; style?: CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden width={Math.round(w)} height={Math.round(w * RATIO)} className={`block ${className}`} style={style} draggable={false} />
  );
}

/** Two pictures on top of each other; the second fades in at `swapAt` (fraction of D). */
function Faces({ a, b, w, D, swapAt }: { a: string; b?: string; w: number; D: number; swapAt: number }) {
  return (
    <div className="relative" style={{ width: w, height: w * RATIO }}>
      <Pic src={a} w={w} className="absolute inset-0" />
      {b && <Pic src={b} w={w} className="olli-fade absolute inset-0" style={at(D, swapAt, 0.02)} />}
    </div>
  );
}

/** Olli as a button: waves on hover, click/tap toggles his tip (and replays). */
function OlliButton({ tip, tipOn, onToggle, children }: { tip?: string; tipOn: boolean; onToggle: () => void; children: ReactNode }) {
  const t = useTranslations("olli");
  if (!tip) return <>{children}</>;
  return (
    <button
      type="button"
      className="olli-btn"
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Escape" && tipOn) onToggle();
      }}
      aria-expanded={tipOn}
      aria-label={tipOn ? t("tipClose") : t("tipOpen")}
      title={tipOn ? undefined : t("tipOpen")}
    >
      <span className="olli-hover relative block">
        {children}
        {/* small "?" so people see he can be tapped (fades in after his move) */}
        <span className="olli-q" aria-hidden>
          ?
        </span>
      </span>
    </button>
  );
}

function Bubble({
  text,
  D,
  popAt,
  style,
  tail = "left",
  tip = false,
}: {
  text: string;
  D: number;
  popAt: number;
  style: CSSProperties;
  tail?: "left" | "right";
  tip?: boolean;
}) {
  return (
    <div
      className={`olli-pop olli-bubble absolute ${tail === "right" ? "olli-bubble-r" : ""} ${tip ? "olli-bubble-tip" : ""}`}
      style={{ ...style, ...at(D, popAt) }}
      // The tip is read out by screen readers when it opens
      role={tip ? "status" : undefined}
    >
      {text}
    </div>
  );
}

/** Which bubble to show and when it pops. */
function bubbleState(t: { tipOn: boolean; closed: boolean }, label: string | undefined, tip: string | undefined, normalAt: number) {
  const text = t.tipOn && tip ? tip : label;
  const popAt = t.tipOn ? TIP_AT : t.closed ? 0 : normalAt;
  return { text, popAt, key: `b${t.tipOn}` };
}

// ---------------------------------------------------------------- loading + empty

/** Sleepy Olli breathing next to the loading text. */
export function OlliLoading({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`flex items-end gap-3 ${className}`} role="status">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={IMG.sleepy} alt="" aria-hidden className="olli-breathe olli-sz-loading block shrink-0" draggable={false} />
      <p className="pb-3 text-sm text-muted">{text}</p>
    </div>
  );
}

/** Sad Olli above the "nothing found" text. `children` = the text (may hold links). */
export function OlliEmpty({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-1 py-2 text-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={IMG.sad} alt="" aria-hidden className="olli-sad olli-sz-empty block" draggable={false} />
      <div className="text-sm text-muted">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------- taxi

/** A road under the taxi result: Olli drives his taxi to the destination, then shows the fare. */
export function OlliTaxi({ trigger, label, tip }: { trigger: Trigger; label: string; tip?: string }) {
  const [ref, w, s] = useBox<HTMLDivElement>();
  const t = useTip(trigger);
  const D = 3000;
  const W = Math.round(120 * s);
  const H = Math.round(W * CAR_RATIO);
  const end = Math.max(0, w - W);
  const show = w > 0 && trigger != null;
  const b = bubbleState(t, label, tip, 0.58);
  return (
    <div ref={ref} className="relative" style={{ height: H + 14, marginTop: 52 }}>
      {show && b.text && (
        <Bubble key={`${t.animKey}${b.key}`} text={b.text} tip={t.tipOn} D={D} popAt={b.popAt} tail="right" style={{ right: W - 10, bottom: H - 6, maxWidth: Math.max(140, w - W + 6) }} />
      )}
      <div className="absolute inset-0 overflow-hidden">
        <div className="olli-road absolute inset-x-0 bottom-1" />
        {show && (
          <div
            key={t.animKey}
            className="olli-drive absolute bottom-[5px] left-0"
            style={{ width: W, height: H, animationDuration: `${D}ms`, "--end": `${end}px`, "--start": `${-W - 20}px` } as Vars}
          >
            <OlliButton tip={tip} tipOn={t.tipOn} onToggle={t.toggle}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.taxi} alt="" aria-hidden width={W} height={H} className="olli-bob block" style={{ animationDuration: `${D}ms` }} draggable={false} />
            </OlliButton>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- perch: fuel, fitness, parking, transit

export type PerchAct = "fuel" | "fitness" | "parking" | "transit";

const perchW = (act: PerchAct) => (act === "fuel" ? 56 : act === "parking" ? 58 : 52);
const laneBase = (act: PerchAct) => {
  const H = perchW(act) * RATIO;
  return act === "transit" ? H * 0.6 : H * FEET - 4;
};

/**
 * Space to leave above the row Olli sits on (a CSS length, grows with --olli-s).
 * Give the row `style={{ marginTop: olliLane(act) }}` and `position: relative`.
 */
export function olliLane(act: PerchAct) {
  return `calc(${laneBase(act).toFixed(1)}px * var(--olli-s, 1))`;
}

/**
 * Put this INSIDE the cheapest row of a list (the row needs `relative` and
 * `marginTop: olliLane(act)`). Olli stands on the row's top edge and does his
 * section's action once per `trigger`:
 *  fuel    – slides in with the nozzle, hops, proud face, bubble with the saving
 *  fitness – four reps with the dumbbell (+1 each), then a bubble
 *  parking – wiggles and throws a parking ticket onto the row (`ticket` = price on it)
 *  transit – the conductor peeks up from behind the row and stamps it
 * `tip` = what he explains when clicked.
 */
export function OlliPerch({
  act,
  trigger,
  label,
  ticket,
  stamp,
  tip,
}: {
  act: PerchAct;
  trigger: Trigger;
  label?: string;
  ticket?: string;
  stamp?: string;
  tip?: string;
}) {
  const [ref, w, s] = useBox<HTMLDivElement>();
  const t = useTip(trigger);
  const D = act === "fitness" ? 3000 : 2600;
  const W = perchW(act) * s;
  const H = W * RATIO;
  const lane = laneBase(act) * s;
  const ABOVE = lane + 140; // the overlay reaches this far above the row (room for bubbles)
  const right = 14;
  const oTop = ABOVE + 4 - H * FEET; // feet on the row's top edge
  const rowTop = ABOVE;
  const left = 14; // parking: Olli stands on the left

  // Bubble above the row, next to Olli: the normal one, or the tip after a click
  const b = bubbleState(t, label, tip, act === "fitness" ? 0.84 : 0.44);
  const bubbleAt: CSSProperties =
    act === "parking"
      ? { left: left + W - 2, bottom: `calc(100% - ${rowTop - 8}px)`, maxWidth: Math.max(140, w - left - W - 2) }
      : { right: right + W - 2, bottom: `calc(100% - ${rowTop - 8}px)`, maxWidth: Math.max(140, w - right - W - 2) };
  const bubble = b.text ? (
    <Bubble key={b.key} text={b.text} tip={t.tipOn} D={D} popAt={b.popAt} tail={act === "parking" ? "left" : "right"} style={bubbleAt} />
  ) : null;

  let body: ReactNode = null;
  if (w > 0 && trigger != null) {
    const btn = (pic: ReactNode) => (
      <OlliButton tip={tip} tipOn={t.tipOn} onToggle={t.toggle}>
        {pic}
      </OlliButton>
    );
    if (act === "fuel") {
      body = (
        <>
          <div className="olli-slide olli-hit absolute" style={{ right, top: oTop, animationDuration: `${D}ms` }}>
            {btn(<Faces a={IMG.fuel} b={IMG.fuelDone} w={W} D={D} swapAt={0.4} />)}
          </div>
          {bubble}
        </>
      );
    }

    if (act === "fitness") {
      body = (
        <>
          <div className="olli-reps olli-hit absolute" style={{ right, top: oTop, animationDuration: `${D}ms` }}>
            {btn(<Pic src={IMG.fitness} w={W} />)}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="olli-plus absolute" style={{ right: right - 14, top: oTop + 4, ...at(D, i * 0.2 + 0.12, 0.15) }}>
              +1
            </span>
          ))}
          {bubble}
        </>
      );
    }

    if (act === "parking") {
      const startX = left + W * 0.3;
      const endX = Math.max(startX, w - 90);
      const startY = oTop + H * 0.5;
      const endY = rowTop + 6 - 34;
      body = (
        <>
          <div className="olli-wiggle olli-hit absolute" style={{ left, top: oTop, animationDuration: `${D}ms` }}>
            {btn(<Faces a={IMG.parking} b={IMG.parkingDone} w={W} D={D} swapAt={0.5} />)}
          </div>
          {ticket && (
            <div
              className="olli-ticket absolute"
              style={{ left: startX, top: startY, animationDuration: `${D}ms`, "--dx": `${endX - startX}px`, "--dy": `${endY - startY}px` } as Vars}
            >
              <span className="olli-ticket-head">P</span>
              <span className="olli-ticket-text">{ticket}</span>
            </div>
          )}
          {t.tipOn && bubble}
        </>
      );
    }

    if (act === "transit") {
      body = (
        <>
          {/* Olli is clipped at the row's top edge, so he peeks up from behind it */}
          <div className="olli-hit absolute overflow-hidden" style={{ right, top: rowTop - lane, width: W, height: lane + 2 }}>
            <div className="olli-peek absolute left-0" style={{ top: lane - H * 0.62, animationDuration: `${D}ms`, "--down": `${H * 0.7}px` } as Vars}>
              {btn(<Pic src={IMG.transit} w={W} />)}
            </div>
          </div>
          {stamp && !t.tipOn && (
            <div className="olli-stamp absolute" style={{ right: right + W + 8, top: rowTop - 32, ...at(D, t.closed ? 0 : 0.46, 0.09) }}>
              {stamp}
            </div>
          )}
          {t.tipOn && bubble}
        </>
      );
    }
  }

  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 bottom-0 z-[1]" style={{ top: -ABOVE, overflow: "clip" }}>
      {body && <div key={t.animKey}>{body}</div>}
    </div>
  );
}

// ---------------------------------------------------------------- shopping

/**
 * Wraps the shop chips. Olli hops with his bag from the right to the cheapest
 * shop (the child element marked `data-olli-target`) and gets excited there.
 */
export function OlliHop({ trigger, label, tip, children }: { trigger: Trigger; label: string; tip?: string; children: ReactNode }) {
  const [ref, w, s] = useBox<HTMLDivElement>();
  const t = useTip(trigger);
  const [targetX, setTargetX] = useState<number | null>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    const target = box?.querySelector("[data-olli-target]");
    if (!box || !target) return setTargetX(null);
    const a = box.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    setTargetX(r.left - a.left + r.width / 2);
  }, [w, s, trigger, ref]);

  const D = 2800;
  const W = 50 * s;
  const H = W * RATIO;
  const lane = Math.round(H * FEET) - 2;
  const ready = w > 0 && targetX !== null && trigger != null;
  const end = Math.max(0, Math.min((targetX ?? 0) - W / 2, w - W));
  const start = Math.max(end, w - W - 4);
  const bubbleLeft = end + W + 2;
  const b = bubbleState(t, label, tip, 0.64);
  return (
    <div ref={ref} className="relative" style={{ paddingTop: lane }}>
      {children}
      {ready && (
        <div key={t.animKey} className="pointer-events-none">
          <div
            className="olli-hop olli-hit absolute"
            style={{ left: end, top: lane + 4 - H * FEET, animationDuration: `${D}ms`, "--d": `${start - end}px` } as Vars}
          >
            <OlliButton tip={tip} tipOn={t.tipOn} onToggle={t.toggle}>
              <Faces a={IMG.shopping} b={IMG.shoppingDone} w={W} D={D} swapAt={0.6} />
            </OlliButton>
          </div>
          {b.text && (
            <Bubble
              key={b.key}
              text={b.text}
              tip={t.tipOn}
              D={D}
              popAt={b.popAt}
              style={
                bubbleLeft + 230 < w
                  ? { left: bubbleLeft, bottom: `calc(100% - ${lane - 4}px)`, maxWidth: w - bubbleLeft }
                  : { right: 0, bottom: `calc(100% - ${lane - H * 0.5}px)`, maxWidth: w }
              }
            />
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- home

/**
 * Wraps the "Today's best deals" card on Home. When the deals have loaded,
 * Olli hops up onto the card's top-right edge, lands, gets proud, and a
 * bubble points at the best deal. Plays once per new deal (`trigger`).
 */
export function OlliDeals({ trigger, label, tip, children }: { trigger: Trigger; label: string; tip?: string; children: ReactNode }) {
  const [ref, w, s] = useBox<HTMLDivElement>();
  const t = useTip(trigger);
  const D = 2200;
  const W = 54 * s;
  const H = W * RATIO;
  const lane = Math.round(H * FEET) - 6; // he stands on the card's top edge
  const on = trigger != null && label !== "";
  const b = bubbleState(t, label, tip, 0.56);
  return (
    <div ref={ref} className="relative" style={{ paddingTop: lane }}>
      {children}
      {on && (
        <div key={t.animKey} className="pointer-events-none">
          <div
            className="olli-deals olli-hit absolute"
            style={{ right: 18, top: lane + 6 - H * FEET, animationDuration: `${D}ms`, "--up": `${H * 0.6}px` } as Vars}
          >
            <OlliButton tip={tip} tipOn={t.tipOn} onToggle={t.toggle}>
              <Faces a={IMG.fuel} b={IMG.fuelDone} w={W} D={D} swapAt={0.5} />
            </OlliButton>
          </div>
          {b.text && (
            <Bubble key={b.key} text={b.text} tip={t.tipOn} D={D} popAt={b.popAt} tail="right" style={{ right: 18 + W - 2, bottom: `calc(100% - ${lane - 2}px)`, ...(w ? { maxWidth: Math.max(140, w - 18 - W - 2) } : {}) }}
            />
          )}
        </div>
      )}
    </div>
  );
}
