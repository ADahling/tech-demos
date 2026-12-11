import { Button } from "@/components/ui/button"

export function WebGpuNotice({
  variant,
  detail,
  onRestart,
}: {
  /** "missing" = this browser has no WebGPU. "lost" = the device died mid-session. */
  variant: "missing" | "lost"
  detail?: string
  onRestart?: () => void
}) {
  return (
    <div className="max-w-xl rounded-3xl border border-primary/30 bg-card p-10 text-center shadow-2xl shadow-primary/10">
      <div className="font-serif text-5xl text-primary">Silk Studio</div>
      <p className="mt-2 text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Dahling Digital
      </p>
      {variant === "lost" ? (
        <>
          <p className="mt-8 text-lg leading-relaxed text-card-foreground">
            The silk slipped — the graphics device stopped.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            This happens when the tab loses the GPU. Start the studio again and the cloth
            drops back onto the pedestal.
          </p>
        </>
      ) : (
        <>
          <p className="mt-8 text-lg leading-relaxed text-card-foreground">
            Dahling, this studio runs on <span className="text-primary">WebGPU</span> — the
            neural silk needs a browser that speaks it.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Open this page in <strong className="text-foreground">Chrome</strong> or{" "}
            <strong className="text-foreground">Edge</strong> (version 113+), or{" "}
            <strong className="text-foreground">Safari 26+</strong> on Mac, iPhone, or iPad, and
            the curtain rises.
          </p>
        </>
      )}
      {detail ? (
        <p className="mt-6 rounded-xl bg-muted px-4 py-3 text-xs text-muted-foreground">{detail}</p>
      ) : null}
      {onRestart ? (
        <Button className="mt-8" onClick={onRestart}>
          Start the studio again
        </Button>
      ) : null}
    </div>
  )
}
