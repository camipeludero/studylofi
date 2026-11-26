/** Renders an icon file (SVG/PNG from Figma) as a mask so it takes the current text color and follows the theme. */
export default function MaskIcon({ src, className = "size-6" }: { src: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ mask: `url("${src}") center / contain no-repeat`, WebkitMask: `url("${src}") center / contain no-repeat` }}
    />
  );
}
