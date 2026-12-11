export function UnsupportedScreen({ message }: { message: string }) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-neutral-950 p-6">
      <div className="max-w-md text-center">
        <p className="text-4xl" aria-hidden>
          🫧
        </p>
        <h1 className="mt-4 text-lg font-semibold text-white/90">
          The bubbles won't blow here
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{message}</p>
        <p className="mt-4 text-xs text-white/40">
          Try a recent Chrome, Edge, Firefox, or Safari — the gallery runs on
          WebGPU and falls back to WebGL2.
        </p>
      </div>
    </div>
  )
}
