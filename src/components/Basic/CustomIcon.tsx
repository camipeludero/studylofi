import { ICON_PATHS } from "./iconPaths";

export type IconName = keyof typeof ICON_PATHS;

type CustomIconProps = {
  name: IconName;
  color?: string;
  /** e.g. "size-[45%]" to scale with the parent; overrides the intrinsic size */
  className?: string;
};

/** Inline pixel icon (Streamline Pixel, or drawn on its grid by scripts/icons/build.py): follows `color`, so themes can restyle it. */
export default function CustomIcon({ name, color = "var(--color-primary)", className }: CustomIconProps) {
  const { size, d } = ICON_PATHS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" style={{ color }} className={className} aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
