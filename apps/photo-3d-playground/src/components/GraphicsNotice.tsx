import { Button } from "@/components/ui/button"

function noticeCopy(kind: "unavailable" | "lost"): { title: string; body: string } {
  switch (kind) {
    case "lost":
      return {
        title: "The picture slipped",
        body: "The graphics context closed. Reload the page and Turbo will turn again.",
      }
    case "unavailable":
      return {
        title: "This browser cannot draw in 3D",
        body: "Dahling Photo 3D needs WebGPU or WebGL. Try a current version of Chrome, Edge, or Safari.",
      }
    default: {
      const never: never = kind
      return never
    }
  }
}

export function GraphicsNotice({
  kind,
}: {
  kind: "unavailable" | "lost"
}) {
  const { title, body } = noticeCopy(kind)
  return (
    <div className="flex h-dvh items-center justify-center bg-[#120c10] px-6 text-center text-[#F6E7D4]">
      <div className="max-w-md space-y-4">
        <p className="font-serif text-4xl text-[#FF3EA5] italic">Dahling</p>
        <h1 className="font-serif text-2xl">{title}</h1>
        <p className="text-sm leading-relaxed text-[#F6E7D4]/80">{body}</p>
        <Button type="button" size="lg" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </div>
    </div>
  )
}
