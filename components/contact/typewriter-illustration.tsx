"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface TypewriterHandle {
  triggerKey: (rawKey: string) => void;
  triggerReturn: () => void;
  triggerSend: () => void;
}

interface TypewriterIllustrationProps {
  onVirtualKey: (key: string) => void;
  onCarriageReturn?: () => void;
  ejecting?: boolean;
  children: ReactNode;
  className?: string;
}

interface KeyDef {
  label: string;
  code: string;
  x: number;
  y: number;
  action?: boolean;
  barIndex: number;
}

const RAW_ROWS: { label: string; code: string; action?: boolean }[][] = [
  [
    { label: "Q", code: "q" },
    { label: "W", code: "w" },
    { label: "E", code: "e" },
    { label: "R", code: "r" },
    { label: "T", code: "t" },
    { label: "Y", code: "y" },
    { label: "U", code: "u" },
    { label: "I", code: "i" },
    { label: "O", code: "o" },
    { label: "P", code: "p" },
  ],
  [
    { label: "A", code: "a" },
    { label: "S", code: "s" },
    { label: "D", code: "d" },
    { label: "F", code: "f" },
    { label: "G", code: "g" },
    { label: "H", code: "h" },
    { label: "J", code: "j" },
    { label: "K", code: "k" },
    { label: "L", code: "l" },
    { label: "⌫", code: "Backspace", action: true },
  ],
  [
    { label: "Z", code: "z" },
    { label: "X", code: "x" },
    { label: "C", code: "c" },
    { label: "V", code: "v" },
    { label: "B", code: "b" },
    { label: "N", code: "n" },
    { label: "M", code: "m" },
    { label: ",", code: "," },
    { label: ".", code: "." },
    { label: "↵", code: "Enter", action: true },
  ],
];

const TYPEBAR_COUNT = 13;

const KEYS: KeyDef[] = RAW_ROWS.flatMap((row, rowIdx) => {
  const y = 165 + rowIdx * 36;
  const xStart = 120 + rowIdx * 10;
  const xStep = 43;
  return row.map((k, colIdx) => ({
    ...k,
    x: xStart + colIdx * xStep,
    y,
    barIndex: Math.min(
      TYPEBAR_COUNT - 1,
      Math.max(0, Math.floor(((colIdx + 0.5) / row.length) * TYPEBAR_COUNT))
    ),
  }));
});

const KEY_BY_CODE = new Map(KEYS.map((k) => [k.code.toLowerCase(), k]));

const TypewriterIllustration = forwardRef<
  TypewriterHandle,
  TypewriterIllustrationProps
>(function TypewriterIllustration(
  { onVirtualKey, onCarriageReturn, ejecting = false, children, className },
  ref
) {
  const idPrefix = useId().replace(/:/g, "");
  const hatchLightId = `${idPrefix}-hatch-light`;
  const hatchDenseId = `${idPrefix}-hatch-dense`;

  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [carriageOffset, setCarriageOffset] = useState(0);
  const [leverKicked, setLeverKicked] = useState(false);
  const [spoolRotation, setSpoolRotation] = useState(0);

  const keyTimerRef = useRef<number | null>(null);
  const barTimerRef = useRef<number | null>(null);
  const leverTimerRef = useRef<number | null>(null);
  const onCarriageReturnRef = useRef(onCarriageReturn);

  useEffect(() => {
    onCarriageReturnRef.current = onCarriageReturn;
  }, [onCarriageReturn]);

  useEffect(() => {
    return () => {
      if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
      if (barTimerRef.current) window.clearTimeout(barTimerRef.current);
      if (leverTimerRef.current) window.clearTimeout(leverTimerRef.current);
    };
  }, []);

  const kickLever = useCallback(() => {
    setLeverKicked(true);
    if (leverTimerRef.current) window.clearTimeout(leverTimerRef.current);
    leverTimerRef.current = window.setTimeout(() => setLeverKicked(false), 260);
  }, []);

  const triggerKey = useCallback(
    (rawKey: string) => {
      const normalized =
        rawKey === "Enter"
          ? "enter"
          : rawKey === "Backspace"
            ? "backspace"
            : rawKey === " "
              ? " "
              : rawKey.toLowerCase();

      setPressedKey(normalized);
      if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
      keyTimerRef.current = window.setTimeout(() => setPressedKey(null), 115);

      const matched = KEY_BY_CODE.get(normalized);
      if (
        normalized !== " " &&
        normalized !== "backspace" &&
        normalized !== "enter"
      ) {
        const barIdx =
          matched?.barIndex ??
          Math.abs(normalized.charCodeAt(0) || 0) % TYPEBAR_COUNT;
        setActiveBar(barIdx);
        if (barTimerRef.current) window.clearTimeout(barTimerRef.current);
        barTimerRef.current = window.setTimeout(() => setActiveBar(null), 105);
      }

      setSpoolRotation((prev) => prev + 18);

      if (normalized === "enter") {
        setCarriageOffset(0);
        kickLever();
      } else if (normalized === "backspace") {
        setCarriageOffset((prev) => Math.min(0, prev + 2));
      } else {
        setCarriageOffset((prev) => {
          const next = prev - 1.5;
          if (next < -12) {
            kickLever();
            onCarriageReturnRef.current?.();
            return 0;
          }
          return next;
        });
      }
    },
    [kickLever]
  );

  useImperativeHandle(
    ref,
    () => ({
      triggerKey,
      triggerReturn: () => {
        setCarriageOffset(0);
        kickLever();
      },
      triggerSend: () => {
        setCarriageOffset(0);
        kickLever();
        setSpoolRotation((prev) => prev + 54);
      },
    }),
    [kickLever, triggerKey]
  );

  const handleKeyClick = (code: string) => {
    triggerKey(code);
    onVirtualKey(code);
  };

  return (
    <div className={`relative w-full text-foreground ${className ?? ""}`}>
      {/* ============================================================
          LAYER 1 + 2: PAPER SHEET CLAMPED AT EXACT 73% ROLLER SLOT WIDTH
          Sharp architectural paper corners, no bottom border—it feeds
          directly behind the front platen roller & paper bail bar below.
         ============================================================ */}
      <div className="relative z-10 mx-auto w-[73.2%]">
        {/* Subtle rear paper-rest backing lip behind the sheet */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-2.5 bottom-0 top-10 -z-10 border-x border-t border-foreground/30 bg-muted/20"
        />

        {/* Actual interactive paper sheet */}
        <div
          className={`relative border-x border-t border-foreground/85 bg-background px-4 pt-5 pb-9 text-foreground transition-[transform,opacity] duration-500 ease-(--ease-expo) motion-reduce:transition-none sm:px-6 sm:pt-6 sm:pb-10 ${
            ejecting ? "-translate-y-12 opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          {/* Subtle top paper margin rule */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-foreground/[0.06]"
          />
          {children}
        </div>
      </div>

      {/* ============================================================
          LAYER 3: FRONT PLATEN ROLLER, PAPER BAIL CLAMP & CHASSIS
          Sits at z-20 overlapping the bottom of the paper (-mt-6) so the
          horizontal paper bail bar, twin pinch rollers, and guide arch
          physically clamp the sheet into the typewriter roller.
         ============================================================ */}
      <div className="pointer-events-none relative z-20 -mt-6 w-full select-none">
        <svg
          viewBox="0 0 640 340"
          role="img"
          aria-label="Interactive black and white ink drawing typewriter"
          className="h-auto w-full overflow-visible"
        >
          <defs>
            <pattern
              id={hatchLightId}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(42)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.16"
              />
            </pattern>

            <pattern
              id={hatchDenseId}
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-42)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="5"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.24"
              />
              <line
                x1="0"
                y1="0"
                x2="5"
                y2="0"
                stroke="currentColor"
                strokeWidth="0.7"
                strokeOpacity="0.1"
              />
            </pattern>
          </defs>

          {/* Ground pen shadow underneath the typewriter */}
          <ellipse
            cx="320"
            cy="326"
            rx="276"
            ry="10"
            fill={`url(#${hatchLightId})`}
          />

          {/* ============================================================
              CLAMPING PLATEN ROLLER & MOVING CARRIAGE (x=66..574, paper=86..554)
             ============================================================ */}
          <g
            style={{
              transform: `translateX(${carriageOffset}px)`,
            }}
            className="transition-transform duration-150 ease-out motion-reduce:transition-none"
          >
            {/* Left axle & knurled knob */}
            <rect
              x="48"
              y="38"
              width="24"
              height="12"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="28"
              y="26"
              width="22"
              height="36"
              rx="5"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="28"
              y="26"
              width="22"
              height="36"
              rx="5"
              fill={`url(#${hatchDenseId})`}
            />
            <line
              x1="35"
              y1="28"
              x2="35"
              y2="60"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.55"
            />
            <line
              x1="42"
              y1="28"
              x2="42"
              y2="60"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.55"
            />

            {/* Right axle & knurled knob */}
            <rect
              x="568"
              y="38"
              width="24"
              height="12"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="590"
              y="26"
              width="22"
              height="36"
              rx="5"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="590"
              y="26"
              width="22"
              height="36"
              rx="5"
              fill={`url(#${hatchDenseId})`}
            />
            <line
              x1="598"
              y1="28"
              x2="598"
              y2="60"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.55"
            />
            <line
              x1="605"
              y1="28"
              x2="605"
              y2="60"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.55"
            />

            {/* Main Platen Roller Cylinder (clamps right over paper bottom edge) */}
            <rect
              x="68"
              y="24"
              width="504"
              height="42"
              rx="14"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="2"
            />
            <rect
              x="68"
              y="40"
              width="504"
              height="26"
              rx="11"
              fill={`url(#${hatchDenseId})`}
            />

            {/* Paper entry slot groove line matching the 73.2% paper width (x=86..554) */}
            <line
              x1="86"
              y1="24"
              x2="554"
              y2="24"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            {/* Specular highlight line across roller crown */}
            <line
              x1="96"
              y1="32"
              x2="544"
              y2="32"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="20 6 6 6"
              opacity="0.45"
            />

            {/* Front Paper Bail Clamping Bar + Twin Pinch Rollers (visually holds paper in place!) */}
            <line
              x1="78"
              y1="14"
              x2="562"
              y2="14"
              stroke="currentColor"
              strokeWidth="2"
            />
            <line
              x1="78"
              y1="14"
              x2="78"
              y2="34"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <line
              x1="562"
              y1="14"
              x2="562"
              y2="34"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="168"
              y="8"
              width="24"
              height="12"
              rx="4"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <rect
              x="448"
              y="8"
              width="24"
              height="12"
              rx="4"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
            />

            {/* Center Metal Paper Alignment Arch clamping front of roller */}
            <path
              d="M286 68 L298 44 L342 44 L354 68 Z"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M313 68 L320 52 L327 68"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />

            {/* Clickable Curved Carriage Return Lever */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Carriage return lever"
              onClick={() => handleKeyClick("Enter")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleKeyClick("Enter");
                }
              }}
              style={{
                transformOrigin: "72px 42px",
                transform: leverKicked ? "rotate(-16deg)" : "rotate(0deg)",
              }}
              className="pointer-events-auto cursor-pointer transition-transform duration-200 ease-out motion-reduce:transition-none"
            >
              <path
                d="M72 42 C54 42 46 24 46 8 L66 2 C70 1 74 4 74 8 C74 12 70 14 65 15 L57 17 C57 28 63 35 74 35"
                fill="var(--background)"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* ============================================================
              VINTAGE STEPPED CHASSIS
             ============================================================ */}
          <path
            d="M96 64 L544 64 L592 286 L592 314 C592 320 587 324 581 324 L59 324 C53 324 48 320 48 314 L48 286 Z"
            fill="var(--background)"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Left & right angled cheek panels with diagonal pen hatching */}
          <path
            d="M96 64 L120 72 L78 286 L48 286 Z"
            fill={`url(#${hatchLightId})`}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M544 64 L520 72 L562 286 L592 286 Z"
            fill={`url(#${hatchLightId})`}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Front skirt plate with NO. / CARL / 3 cleanly below spacebar */}
          <path
            d="M48 286 L592 286 L592 314 C592 320 587 324 581 324 L59 324 C53 324 48 320 48 314 Z"
            fill={`url(#${hatchLightId})`}
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <text
            x="72"
            y="310"
            fill="currentColor"
            fontSize="10"
            fontWeight="600"
            letterSpacing="1.2"
            opacity="0.72"
          >
            NO.
          </text>
          <text
            x="320"
            y="310"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11.5"
            fontWeight="700"
            letterSpacing="5"
            opacity="0.88"
          >
            CARL
          </text>
          <text
            x="568"
            y="310"
            textAnchor="end"
            fill="currentColor"
            fontSize="10"
            fontWeight="600"
            opacity="0.72"
          >
            3
          </text>

          {/* Corner rivets */}
          {[
            [108, 76],
            [532, 76],
            [66, 274],
            [574, 274],
          ].map(([cx, cy]) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r="2.6"
              fill="var(--background)"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          ))}

          {/* Twin Shoulder Spool Wells + Rotating Spoked Ribbon Spools */}
          {[164, 476].map((cx) => (
            <g key={cx}>
              <ellipse
                cx={cx}
                cy="94"
                rx="34"
                ry="16"
                fill={`url(#${hatchDenseId})`}
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <g
                style={{
                  transformOrigin: `${cx}px 92px`,
                  transform: `rotate(${spoolRotation}deg)`,
                }}
                className="transition-transform duration-150 ease-out motion-reduce:transition-none"
              >
                <circle
                  cx={cx}
                  cy="92"
                  r="22"
                  fill="var(--background)"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <line
                  x1={cx - 18}
                  y1="92"
                  x2={cx + 18}
                  y2="92"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <line
                  x1={cx}
                  y1="74"
                  x2={cx}
                  y2="110"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <circle
                  cx={cx}
                  cy="92"
                  r="5"
                  fill="var(--background)"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </g>
            </g>
          ))}

          {/* Recessed Curved Typebar Basket */}
          <path
            d="M212 72 L428 72 L444 128 Q320 114 196 128 Z"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />

          {/* 13 Fanned Ink-Drawn Typebars */}
          <g>
            {Array.from({ length: TYPEBAR_COUNT }, (_, idx) => {
              const t = idx / (TYPEBAR_COUNT - 1);
              const xBottom = 224 + t * 192;
              const yBottom = 124 - Math.sin(t * Math.PI) * 10;
              const isStriking = activeBar === idx;
              const xTop = isStriking ? 320 : 254 + t * 132;
              const yTop = isStriking ? 60 : 90 - Math.sin(t * Math.PI) * 8;

              return (
                <g key={idx}>
                  <line
                    x1={xBottom}
                    y1={yBottom}
                    x2={xTop}
                    y2={yTop}
                    stroke="currentColor"
                    strokeWidth={isStriking ? "2.4" : "1.25"}
                    opacity={isStriking ? "1" : "0.6"}
                  />
                  <circle
                    cx={xTop}
                    cy={yTop}
                    r={isStriking ? "3.8" : "2.1"}
                    fill={isStriking ? "currentColor" : "var(--background)"}
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
          </g>

          {/* Recessed Keyboard Deck Border (houses 3 key rows + spacebar) */}
          <path
            d="M104 138 L536 138 L564 282 L76 282 Z"
            fill={`url(#${hatchDenseId})`}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* ============================================================
              31 CLICKABLE INK-DRAWN ROUND QWERTY KEYS + SPACEBAR
             ============================================================ */}
          <g className="pointer-events-auto">
            {KEYS.map((keyDef) => {
              const isPressed = pressedKey === keyDef.code.toLowerCase();
              const pressY = isPressed ? 4.5 : 0;

              return (
                <g
                  key={keyDef.code}
                  role="button"
                  tabIndex={-1}
                  aria-label={`Key ${keyDef.label}`}
                  onClick={() => handleKeyClick(keyDef.code)}
                  className="group cursor-pointer"
                >
                  <ellipse
                    cx={keyDef.x}
                    cy={keyDef.y + 6.5}
                    rx="15.5"
                    ry="12.5"
                    fill="currentColor"
                    opacity="0.22"
                  />
                  <line
                    x1={keyDef.x}
                    y1={keyDef.y + 6}
                    x2={keyDef.x}
                    y2={keyDef.y + 13}
                    stroke="currentColor"
                    strokeWidth="2.2"
                    opacity="0.45"
                  />

                  <g
                    style={{ transform: `translateY(${pressY}px)` }}
                    className="transition-transform duration-75 ease-out motion-reduce:transition-none"
                  >
                    <ellipse
                      cx={keyDef.x}
                      cy={keyDef.y}
                      rx="16.5"
                      ry="13.5"
                      fill={
                        keyDef.action || isPressed
                          ? "currentColor"
                          : "var(--background)"
                      }
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="transition-colors duration-100 group-hover:fill-foreground"
                    />

                    <ellipse
                      cx={keyDef.x}
                      cy={keyDef.y - 0.5}
                      rx="13"
                      ry="10.2"
                      fill="none"
                      stroke={
                        keyDef.action || isPressed
                          ? "var(--background)"
                          : "currentColor"
                      }
                      strokeWidth="0.85"
                      opacity="0.45"
                      className="group-hover:stroke-background"
                    />

                    <text
                      x={keyDef.x}
                      y={keyDef.y + 3.5}
                      textAnchor="middle"
                      fontSize={keyDef.action ? "11.5" : "12"}
                      fontWeight="700"
                      fill={
                        keyDef.action || isPressed
                          ? "var(--background)"
                          : "currentColor"
                      }
                      className="pointer-events-none transition-colors duration-100 group-hover:fill-background"
                    >
                      {keyDef.label}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Wide Ink-Drawn Spacebar inside recessed keyboard deck */}
            <g
              role="button"
              tabIndex={-1}
              aria-label="Spacebar"
              onClick={() => handleKeyClick(" ")}
              className="group cursor-pointer"
            >
              <rect
                x="212"
                y="261"
                width="216"
                height="16"
                rx="6"
                fill="currentColor"
                opacity="0.24"
              />
              <g
                style={{
                  transform: `translateY(${pressedKey === " " ? 3.5 : 0}px)`,
                }}
                className="transition-transform duration-75 ease-out motion-reduce:transition-none"
              >
                <rect
                  x="212"
                  y="256"
                  width="216"
                  height="16"
                  rx="6"
                  fill={
                    pressedKey === " " ? "currentColor" : "var(--background)"
                  }
                  stroke="currentColor"
                  strokeWidth="1.85"
                  className="transition-colors duration-100 group-hover:fill-foreground"
                />
                <line
                  x1="228"
                  y1="264"
                  x2="412"
                  y2="264"
                  stroke={
                    pressedKey === " " ? "var(--background)" : "currentColor"
                  }
                  strokeWidth="1"
                  opacity="0.35"
                  className="group-hover:stroke-background"
                />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
});

export default TypewriterIllustration;
