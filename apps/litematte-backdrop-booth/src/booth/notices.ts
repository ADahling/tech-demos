import type { BoothNotice } from "@/booth/types"
import { assertNever } from "@/booth/types"

const CAMERA_ERRORS = [
  "NotAllowedError",
  "PermissionDeniedError",
  "NotFoundError",
  "DevicesNotFoundError",
  "NotReadableError",
  "TrackStartError",
  "SecurityError",
  "OverconstrainedError",
  "AbortError",
] as const

type CameraErrorName = (typeof CAMERA_ERRORS)[number] | "other"

function cameraErrorName(error: unknown): CameraErrorName {
  const name = error instanceof DOMException ? error.name : ""
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
    case "NotFoundError":
    case "DevicesNotFoundError":
    case "NotReadableError":
    case "TrackStartError":
    case "SecurityError":
    case "OverconstrainedError":
    case "AbortError":
      return name
    default:
      return "other"
  }
}

export function noticeNoCamera(): BoothNotice {
  return {
    id: "camera",
    title: "No camera in this browser",
    body: "This browser can't share a camera. Upload a clip, or keep the sample reel — either way it stays on this device.",
  }
}

export function noticeForCameraError(error: unknown): BoothNotice {
  const name = cameraErrorName(error)
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return {
        id: "camera",
        title: "Camera permission is off",
        body: "The browser blocked the camera. Allow it in the site settings, or stay on the sample reel. Nothing here gets uploaded.",
      }
    case "NotFoundError":
    case "DevicesNotFoundError":
      return {
        id: "camera",
        title: "No camera found",
        body: "There's no camera to open. Upload a video or photo, or keep rolling the sample reel.",
      }
    case "NotReadableError":
    case "TrackStartError":
      return {
        id: "camera",
        title: "Camera is busy",
        body: "Another app is using the camera. Close it and try again, or upload a clip instead.",
      }
    case "SecurityError":
      return {
        id: "camera",
        title: "Camera needs a secure page",
        body: "Browsers only share the camera on HTTPS or localhost. The sample reel still plays here.",
      }
    case "OverconstrainedError":
      return {
        id: "camera",
        title: "Camera can't match this booth",
        body: "The camera refused the requested picture size. Try it again, or upload a clip.",
      }
    case "AbortError":
      return {
        id: "camera",
        title: "Camera request was cancelled",
        body: "The camera never started. You can try again, or use the sample reel.",
      }
    case "other":
      return {
        id: "camera",
        title: "Couldn't open the camera",
        body: "Something went wrong starting the camera. The sample reel and uploads still work, and they stay on this device.",
      }
    default:
      return assertNever(name)
  }
}

export type CapabilityGap = "webgl" | "wasm" | "recorder"

export function noticeForCapability(kind: CapabilityGap): BoothNotice {
  switch (kind) {
    case "webgl":
      return {
        id: "capability",
        title: "This browser can't run the booth",
        body: "Backdrop Booth needs WebGL 2 to composite the matte. Chrome, Edge, or a current Firefox will do it. Your clip never leaves the page.",
      }
    case "wasm":
      return {
        id: "capability",
        title: "The matte didn't start",
        body: "LiteMatte's on-device model needs WebAssembly. Refresh the page, or try a current Chrome or Edge. Nothing is uploaded either way.",
      }
    case "recorder":
      return {
        id: "recorder",
        title: "This browser can't record WebM",
        body: "Snapshots still work. Recording needs MediaRecorder with WebM, which Chrome and Edge provide.",
      }
    default:
      return assertNever(kind)
  }
}

export function noticeMicDenied(): BoothNotice {
  return {
    id: "mic",
    title: "Microphone stayed off",
    body: "Permission was blocked, so this take is silent. The picture is still recording.",
  }
}

export function noticeBadFile(kind: "media" | "backdrop"): BoothNotice {
  switch (kind) {
    case "media":
      return {
        id: "file",
        title: "That file didn't open",
        body: "Use a video or a photo from this device. It is read locally and never uploaded.",
      }
    case "backdrop":
      return {
        id: "file",
        title: "That backdrop didn't open",
        body: "Choose an image file. It stays in this tab — nothing is uploaded.",
      }
    default:
      return assertNever(kind)
  }
}
