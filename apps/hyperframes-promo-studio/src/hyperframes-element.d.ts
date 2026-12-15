import type { HyperframesPlayer } from "@hyperframes/player"

type PlayerProps = React.HTMLAttributes<HyperframesPlayer> & {
  srcdoc?: string
  width?: string
  height?: string
  muted?: boolean
  autoplay?: boolean
  loop?: boolean
  "runtime-src"?: string
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "hyperframes-player": React.DetailedHTMLProps<PlayerProps, HyperframesPlayer>
    }
  }
}
