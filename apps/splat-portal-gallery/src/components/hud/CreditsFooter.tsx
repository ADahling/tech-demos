import type { WorldDef } from "@/engine/worlds"

export function CreditsFooter({ world }: { world: WorldDef }) {
  const { credit } = world
  return (
    <p className="pointer-events-auto absolute bottom-1 left-2 max-w-[65%] text-[10px] leading-4 text-white/35">
      <a
        href={credit.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="underline-offset-2 hover:underline"
      >
        “{credit.title}” by {credit.author}
      </a>{" "}
      ·{" "}
      <a
        href={credit.licenseUrl}
        target="_blank"
        rel="noreferrer"
        className="underline-offset-2 hover:underline"
      >
        {credit.license}
      </a>{" "}
      · rendered with{" "}
      <a
        href="https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite"
        target="_blank"
        rel="noreferrer"
        className="underline-offset-2 hover:underline"
      >
        Gaussian-Splat-Lite
      </a>
    </p>
  )
}
