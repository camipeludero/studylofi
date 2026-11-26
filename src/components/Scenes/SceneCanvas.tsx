import { useEffect, useRef } from "react";

export type SceneRenderer = {
  width: number;
  height: number;
  /** draws into the canvas; returns a stop function */
  start: (canvas: HTMLCanvasElement, opts: { animate: boolean }) => () => void;
};

/** Low-res procedural scene scaled up crisply to cover its container. */
export default function SceneCanvas({ id, scene, animate }: { id: string; scene: SceneRenderer; animate: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? scene.start(ref.current, { animate }) : undefined), [scene, animate]);
  return (
    <canvas
      ref={ref}
      data-scene={id}
      aria-hidden="true"
      width={scene.width}
      height={scene.height}
      className="scene-image pointer-events-none absolute inset-0 size-full object-cover [image-rendering:pixelated]"
    />
  );
}
