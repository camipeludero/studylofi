import SceneCanvas from "@/components/Scenes/SceneCanvas";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Background } from "@/settings/backgrounds";

/** Desktop background art: procedural canvas, looping video, or still image (reduced motion = still). */
export default function SceneLayer({ background }: { background: Background }) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  if (background.scene) return <SceneCanvas key={background.id} id={background.id} scene={background.scene} animate={!reduceMotion} />;
  if (background.video && !reduceMotion)
    return (
      <video
        key={background.id}
        data-scene={background.id}
        aria-hidden="true"
        className="scene-image pointer-events-none absolute inset-0 size-full object-cover"
        src={background.video}
        poster={background.src}
        autoPlay
        muted
        loop
        playsInline
      />
    );
  if (!background.src) return null;
  return (
    <div
      data-scene={background.id}
      aria-hidden="true"
      className="scene-image pointer-events-none absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${background.src})` }}
    />
  );
}
