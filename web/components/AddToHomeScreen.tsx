"use client";

import { useState, type ReactNode } from "react";

/**
 * How to put HamEats on your home screen: one short line per step, each with a small drawing of the screen and
 * the thing to tap circled in gold. Shows the phone you're on (iPhone or Android), with a toggle for the other.
 * The drawings are inline SVG so they follow light/dark mode and never need loading.
 */

type Phone = "iphone" | "android";

const ICON = "/icons/icon-192.png?v=9";

/* Shared drawing pieces. */
const screen = "fill-zinc-100 dark:fill-zinc-900";
const panel = "fill-white dark:fill-zinc-800";
const line = "stroke-zinc-200 dark:stroke-zinc-700";
const ink = "fill-zinc-800 dark:fill-zinc-100";
const faint = "fill-zinc-400 dark:fill-zinc-500";
const iosBlue = "fill-[#007aff] dark:fill-[#0a84ff]";

/** The gold "tap here" ring. */
function Tap({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={h / 2}
      className="fill-gold/15 stroke-gold"
      strokeWidth={3}
    />
  );
}

function Drawing({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 280 100"
      role="img"
      aria-label={label}
      className="mt-2 w-full overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
      style={{ fontFamily: "inherit" }}
    >
      <rect width="280" height="100" className={screen} />
      {children}
    </svg>
  );
}

/** A menu row: icon slot on the left, label, optional highlight. */
function Row({ y, text, icon, tap }: { y: number; text: string; icon?: ReactNode; tap?: boolean }) {
  return (
    <g>
      {tap && <Tap x={44} y={y - 15} w={192} h={30} />}
      <text x={86} y={y + 5} fontSize={14} fontWeight={tap ? 700 : 400} className={tap ? ink : faint}>
        {text}
      </text>
      <g transform={`translate(62 ${y})`} className={tap ? "stroke-zinc-800 dark:stroke-zinc-100" : "stroke-zinc-400 dark:stroke-zinc-500"}>
        {icon}
      </g>
    </g>
  );
}

const shareIcon = (
  <g fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-5 -2v8h10v-8" />
    <path d="M0 -8v9M-3.5 -4.5 0 -8l3.5 3.5" />
  </g>
);
const plusSquare = (
  <g fill="none" strokeWidth={1.8} strokeLinecap="round">
    <rect x={-6.5} y={-6.5} width={13} height={13} rx={3} />
    <path d="M0 -3.5v7M-3.5 0h7" />
  </g>
);
const plainIcon = (
  <g fill="none" strokeWidth={1.8}>
    <rect x={-6} y={-6} width={12} height={12} rx={2.5} />
  </g>
);
const phoneIcon = (
  <g fill="none" strokeWidth={1.8} strokeLinecap="round">
    <rect x={-4.5} y={-7} width={9} height={14} rx={2} />
    <path d="M-1.5 4.5h3" />
  </g>
);

const IPHONE_STEPS: { text: ReactNode; label: string; drawing: ReactNode }[] = [
  {
    text: (
      <>
        Tap the <b>•••</b> button at the bottom.
      </>
    ),
    label: "Safari's bottom bar with the three-dots button circled",
    drawing: (
      <>
        <rect x={0} y={44} width={280} height={56} className={panel} />
        <line x1={0} y1={44} x2={280} y2={44} className={line} />
        <circle cx={30} cy={72} r={16} className={screen} />
        <path d="M33 65l-7 7 7 7" fill="none" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="stroke-zinc-500" />
        <rect x={54} y={56} width={164} height={32} rx={16} className={screen} />
        <text x={136} y={77} fontSize={13} textAnchor="middle" className={ink}>
          hameats.app
        </text>
        <circle cx={248} cy={72} r={16} className={screen} />
        <g className={ink}>
          <circle cx={241} cy={72} r={2.2} />
          <circle cx={248} cy={72} r={2.2} />
          <circle cx={255} cy={72} r={2.2} />
        </g>
        <Tap x={226} y={50} w={44} h={44} />
      </>
    ),
  },
  {
    text: (
      <>
        Tap <b>Share</b>.
      </>
    ),
    label: "The Safari menu with Share circled",
    drawing: (
      <>
        <rect x={40} y={8} width={200} height={84} rx={14} className={panel} />
        <Row y={30} text="Share" icon={shareIcon} tap />
        <Row y={58} text="Add to Bookmarks" icon={plainIcon} />
        <Row y={84} text="New Tab" icon={plainIcon} />
      </>
    ),
  },
  {
    text: (
      <>
        Scroll down and tap <b>Add to Home Screen</b>.
      </>
    ),
    label: "The share sheet scrolled down, with Add to Home Screen circled",
    drawing: (
      <>
        <rect x={40} y={8} width={200} height={84} rx={14} className={panel} />
        <Row y={24} text="Copy" icon={plainIcon} />
        <Row y={48} text="Add to Favorites" icon={plainIcon} />
        <Row y={76} text="Add to Home Screen" icon={plusSquare} tap />
        <path d="M258 30v36M251 59l7 7 7-7" fill="none" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-gold" />
      </>
    ),
  },
  {
    text: (
      <>
        Tap <b>Add</b> in the top-right corner.
      </>
    ),
    label: "The Add to Home Screen page with the Add button circled",
    drawing: (
      <>
        <rect x={0} y={0} width={280} height={100} className={panel} />
        <text x={16} y={30} fontSize={14} className={iosBlue}>
          Cancel
        </text>
        <text x={140} y={30} fontSize={13} fontWeight={600} textAnchor="middle" className={ink}>
          Add to Home Screen
        </text>
        <text x={246} y={30} fontSize={14} fontWeight={700} textAnchor="middle" className={iosBlue}>
          Add
        </text>
        <Tap x={224} y={12} w={44} h={26} />
        <line x1={0} y1={46} x2={280} y2={46} className={line} />
        <image href={ICON} x={20} y={56} width={34} height={34} style={{ clipPath: "inset(0 round 8px)" }} />
        <text x={66} y={78} fontSize={15} className={ink}>
          HamEats
        </text>
      </>
    ),
  },
];

const ANDROID_STEPS: typeof IPHONE_STEPS = [
  {
    text: (
      <>
        Tap the <b>⋮</b> menu in the top-right corner.
      </>
    ),
    label: "Chrome's address bar with the three-dots menu circled",
    drawing: (
      <>
        <rect x={0} y={0} width={280} height={56} className={panel} />
        <line x1={0} y1={56} x2={280} y2={56} className={line} />
        <rect x={14} y={12} width={200} height={32} rx={16} className={screen} />
        <text x={36} y={33} fontSize={13} className={ink}>
          hameats.app
        </text>
        <rect x={224} y={19} width={18} height={18} rx={4} fill="none" strokeWidth={1.8} className="stroke-zinc-500" />
        <g className={ink}>
          <circle cx={262} cy={21} r={2.2} />
          <circle cx={262} cy={28} r={2.2} />
          <circle cx={262} cy={35} r={2.2} />
        </g>
        <Tap x={248} y={10} w={28} h={36} />
      </>
    ),
  },
  {
    text: (
      <>
        Tap <b>Add to Home screen</b> (it may say <b>Install app</b>).
      </>
    ),
    label: "Chrome's menu with Add to Home screen circled",
    drawing: (
      <>
        <rect x={40} y={8} width={200} height={84} rx={10} className={panel} />
        <Row y={24} text="New tab" icon={plainIcon} />
        <Row y={48} text="Bookmarks" icon={plainIcon} />
        <Row y={76} text="Add to Home screen" icon={phoneIcon} tap />
      </>
    ),
  },
  {
    text: (
      <>
        Tap <b>Install</b> (or <b>Add</b>).
      </>
    ),
    label: "The install pop-up with the Install button circled",
    drawing: (
      <>
        <rect x={30} y={8} width={220} height={84} rx={16} className={panel} />
        <image href={ICON} x={48} y={20} width={30} height={30} style={{ clipPath: "inset(0 round 15px)" }} />
        <text x={88} y={40} fontSize={15} fontWeight={600} className={ink}>
          Install HamEats?
        </text>
        <text x={150} y={78} fontSize={14} fontWeight={600} textAnchor="middle" className="fill-[#1a73e8] dark:fill-[#8ab4f8]">
          Cancel
        </text>
        <text x={212} y={78} fontSize={14} fontWeight={700} textAnchor="middle" className="fill-[#1a73e8] dark:fill-[#8ab4f8]">
          Install
        </text>
        <Tap x={182} y={60} w={60} h={26} />
      </>
    ),
  },
];

export function AddToHomeScreenSteps() {
  // Start on the phone they're holding. Only ever rendered after a tap (never on the server), so reading the
  // user agent here can't cause a hydration mismatch.
  const [phone, setPhone] = useState<Phone>(() =>
    typeof navigator !== "undefined" && /android/i.test(navigator.userAgent) ? "android" : "iphone",
  );

  const steps = phone === "iphone" ? IPHONE_STEPS : ANDROID_STEPS;

  return (
    <div>
      <div role="tablist" aria-label="Phone" className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
        {(["iphone", "android"] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={phone === p}
            onClick={() => setPhone(p)}
            className={`rounded-md py-2 text-base font-semibold ${
              phone === p
                ? "bg-white text-zinc-900 shadow-sm dark:bg-surface dark:text-zinc-100"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {p === "iphone" ? "iPhone" : "Android"}
          </button>
        ))}
      </div>

      <ol className="space-y-5">
        {steps.map((step, i) => (
          <li key={`${phone}-${i}`}>
            <p className="flex items-baseline gap-3 text-lg text-zinc-900 dark:text-zinc-100">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-fill text-sm font-bold text-on-accent">
                {i + 1}
              </span>
              <span>{step.text}</span>
            </p>
            <Drawing label={step.label}>{step.drawing}</Drawing>
          </li>
        ))}
      </ol>
    </div>
  );
}
