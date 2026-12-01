import type { ReactNode } from "react";

type IconDef = { width: number; height: number; body: ReactNode };

const path = (d: string) => <path fillRule="evenodd" clipRule="evenodd" d={d} fill="currentColor" />;

const ICONS = {
  close: {
    width: 14,
    height: 14,
    body: (
      <path
        d="M0 0H2V2H0V0ZM4 4H2V2H4V4ZM6 6H4V4H6V6ZM8 6H6V8H4V10H2V12H0V14H2V12H4V10H6V8H8V10H10V12H12V14H14V12H12V10H10V8H8V6ZM10 4V6H8V4H10ZM12 2V4H10V2H12ZM12 2V0H14V2H12Z"
        fill="currentColor"
      />
    ),
  },
  expand: {
    width: 24,
    height: 24,
    body: path("M3 3H10V5H5V10H3V3ZM14 3H21V10H19V5H14V3ZM3 14H5V19H10V21H3V14ZM19 14H21V21H14V19H19V14Z"),
  },
  gear: {
    width: 14,
    height: 14,
    body: (
      <path
        d="M5 0H9V1H5ZM1 1H3V2H1ZM5 1H9V2H5ZM11 1H13V2H11ZM1 2H13V3H1ZM2 3H12V4H2ZM2 4H5V5H2ZM9 4H12V5H9ZM0 5H4V9H0ZM10 5H14V9H10ZM2 9H5V10H2ZM9 9H12V10H9ZM2 10H12V11H2ZM1 11H13V12H1ZM1 12H3V13H1ZM5 12H9V13H5ZM11 12H13V13H11ZM5 13H9V14H5Z"
        fill="currentColor"
      />
    ),
  },
  grid: { width: 14, height: 14, body: path("M0 0H6V6H0V0ZM8 0H14V6H8V0ZM0 8H6V14H0V8ZM8 8H14V14H8V8Z") },
  max: { width: 16, height: 14, body: path("M0 0H15.5556V14H0V0ZM14 12.4444V3.11111H1.55556V12.4444H14Z") },
  min: { width: 12, height: 2, body: <line y1="1" x2="12" y2="1" stroke="currentColor" strokeWidth="2" /> },
  muted: {
    width: 24,
    height: 24,
    body: (
      <>
        {path("M9 2H11V22H9V20H7V18H9V6H7V4H9V2ZM5 8V6H7V8H5ZM3 10H5V8H3H1V10V14V16H3H5V18H7V16H5V14H3V10Z")}
        <rect x="15" y="11" width="2" height="2" fill="currentColor" />
        <rect x="13" y="9" width="2" height="2" fill="currentColor" />
        <rect x="17" y="13" width="2" height="2" fill="currentColor" />
        <rect x="17" y="9" width="2" height="2" fill="currentColor" />
        <rect x="13" y="13" width="2" height="2" fill="currentColor" />
      </>
    ),
  },
  next: { width: 24, height: 24, body: path("M6 4H8V6H10V8H12V10H14V14H12V16H10V18H8V20H6V4ZM18 4H16V20H18V4Z") },
  prev: { width: 24, height: 24, body: path("M6 4H8V20H6V4ZM18 4H16V6H14V9H12V11H10V13H12V16H14V18H16V20H18V4Z") },
  pause: { width: 24, height: 24, body: path("M10 4H5V20H10V4ZM19 4H14V20H19V4Z") },
  play: { width: 24, height: 24, body: path("M10 20H8V4H10V6H12V9H14V11H16V13H14V15H12V18H10V20Z") },
  stop: { width: 24, height: 24, body: <rect x="6" y="6" width="12" height="12" fill="currentColor" /> },
  plus: { width: 24, height: 24, body: path("M11 4H13V6V11H20V13H13V18V20H11V18V13H4V11H11V6V4Z") },
  trash: {
    width: 24,
    height: 24,
    body: path(
      "M15.9995 2H15.9998V4H15.9995V6H17.9995H19.9995H21.9995V8H19.9995V20H19.9998V22L19.9995 22H17.9995H5.99976L3.99976 22V20V8H1.99951V6H3.99976H5.99976H7.99976V4V2H9.99976H13.9995H15.9995ZM13.9995 4H9.99976V6H13.9995V4ZM13.9995 8H9.99976H7.99976L5.99976 8V20H17.9995V8L15.9995 8H13.9995ZM8.99951 10H10.9995V18H8.99951V10ZM14.9998 10H12.9998V18H14.9998V10Z",
    ),
  },
  undo: {
    width: 24,
    height: 24,
    body: path("M8 4H10V6H8V4ZM18 10V8H8V6H6V8H4V10H6V12H8V14H10V12H8V10H18ZM18 18V10H20V18H18ZM18 18V20H12V18H18Z"),
  },
  volume: {
    width: 24,
    height: 24,
    body: path(
      "M11 2H9V4H7V6H5V8H3H1V10V14V16H3H5V18H7V20H9V22H11V2ZM7 18V16H5V14H3V10H5V8H7V6H9V18H7ZM13 10H15V14H13V10ZM21 4H19V2H13V4H19V6H21V18H19V20H13V22H19V20H21V18H23V6H21V4ZM19 8H17V6H13V8H17V16H13V18H17V16H19V8Z",
    ),
  },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;

type CustomIconProps = {
  name: IconName;
  color?: string;
  /** e.g. "size-[45%]" to scale with the parent; overrides the intrinsic size */
  className?: string;
};

export default function CustomIcon({ name, color = "var(--color-primary)", className }: CustomIconProps) {
  const { width, height, body } = ICONS[name];
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ color }}
      className={className}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}
