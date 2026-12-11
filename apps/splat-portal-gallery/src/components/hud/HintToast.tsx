const COARSE =
  typeof window !== "undefined" &&
  window.matchMedia?.("(pointer: coarse)").matches

export function HintToast({ visible }: { visible: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-20 flex justify-center transition-opacity duration-700 sm:bottom-24 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <p className="max-w-[85%] rounded-full bg-neutral-900/80 px-4 py-2 text-center text-xs text-white/80 shadow-lg backdrop-blur">
        {COARSE
          ? "Drag to look around · use the stick to stroll · tap a bubble to jump worlds"
          : "Drag to look around · WASD to stroll (E/Q up & down) · click or walk into a bubble to jump worlds"}
      </p>
    </div>
  )
}
