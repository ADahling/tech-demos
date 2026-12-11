import { useCallback, useEffect, useRef, useState } from "react"

import { posterUrl, sampleUrl } from "@/booth/assets"
import { BoothEngine } from "@/booth/engine"
import type { MediaSource } from "@/booth/engine"
import {
  noticeBadFile,
  noticeForCameraError,
  noticeForCapability,
  noticeMicDenied,
  noticeNoCamera,
} from "@/booth/notices"
import {
  canvasToPng,
  downloadBlob,
  formatClock,
  startClip,
  timestamp,
  webmSupported,
} from "@/booth/record"
import type { RecordingHandle } from "@/booth/record"
import type { BackdropChoice, BoothNotice, EngineSettings, SourceKind } from "@/booth/types"
import { DEFAULT_SETTINGS, fileTag } from "@/booth/types"

const MAX_RECORD_SECONDS = 60

function stopStream(video: HTMLVideoElement): void {
  const stream = video.srcObject
  if (stream instanceof MediaStream) {
    for (const track of stream.getTracks()) track.stop()
  }
  video.srcObject = null
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("image"))
    image.src = url
  })
}

export function useBooth() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const beforeRef = useRef<HTMLCanvasElement>(null)
  const afterRef = useRef<HTMLCanvasElement>(null)
  const glRef = useRef<HTMLCanvasElement>(null)
  const finderRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<BoothEngine | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const uploadRef = useRef<ImageBitmap | null>(null)
  const mediaUrlRef = useRef<string | null>(null)
  const recordingRef = useRef<RecordingHandle | null>(null)
  const timerRef = useRef<number | null>(null)
  const mediaInputRef = useRef<HTMLInputElement>(null)
  const backdropInputRef = useRef<HTMLInputElement>(null)

  const [settings, setSettings] = useState<EngineSettings>(DEFAULT_SETTINGS)
  const settingsRef = useRef(settings)

  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading")
  const [fps, setFps] = useState(0)
  const [source, setSource] = useState<SourceKind>("sample")
  const [mediaName, setMediaName] = useState<string | null>(null)
  const [needsGesture, setNeedsGesture] = useState(false)
  const [notices, setNotices] = useState<BoothNotice[]>(() =>
    webmSupported() ? [] : [noticeForCapability("recorder")],
  )
  const [recording, setRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [canRecord, setCanRecord] = useState(() => webmSupported())
  const [split, setSplit] = useState(0)
  const [mic, setMic] = useState(false)
  const micRef = useRef(false)
  const [backdropName, setBackdropName] = useState<string | null>(null)
  const [backdropUrl, setBackdropUrl] = useState<string | null>(null)
  const backdropUrlRef = useRef<string | null>(null)

  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  useEffect(() => {
    micRef.current = mic
  }, [mic])

  const pushNotice = useCallback((notice: BoothNotice) => {
    setNotices((current) => {
      const rest = current.filter((item) => item.id !== notice.id)
      return [...rest, notice].slice(-2)
    })
  }, [])

  const dismissNotice = useCallback((id: string) => {
    setNotices((current) => current.filter((item) => item.id !== id))
  }, [])

  const revokeMediaUrl = useCallback(() => {
    if (mediaUrlRef.current) {
      URL.revokeObjectURL(mediaUrlRef.current)
      mediaUrlRef.current = null
    }
  }, [])

  const stopRecording = useCallback(() => {
    recordingRef.current?.stop()
  }, [])

  const clearTimer = useCallback(() => {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const playUrl = useCallback((url: string, loop: boolean) => {
    const video = videoRef.current
    if (!video) return
    stopStream(video)
    video.onerror = () => {
      video.onerror = null
      pushNotice(noticeBadFile("media"))
    }
    video.src = url
    video.loop = loop
    video.muted = true
    void video.play().then(
      () => setNeedsGesture(false),
      () => setNeedsGesture(true),
    )
  }, [pushNotice])

  const showSample = useCallback(() => {
    imageRef.current = null
    revokeMediaUrl()
    setSource("sample")
    setMediaName(null)
    setSettings((current) => ({ ...current, mirror: false }))
    const video = videoRef.current
    if (video) video.onerror = null
    playUrl(sampleUrl, true)
    engineRef.current?.reset()
  }, [playUrl, revokeMediaUrl])

  useEffect(() => {
    const video = videoRef.current
    const before = beforeRef.current
    const after = afterRef.current
    const gl = glRef.current
    if (!video || !before || !after || !gl) return

    video.muted = true
    video.loop = true
    video.playsInline = true
    video.src = sampleUrl
    void video.play().then(
      () => setNeedsGesture(false),
      () => setNeedsGesture(true),
    )

    const engine = new BoothEngine({
      video,
      before,
      after,
      gl,
      getSettings: () => settingsRef.current,
      getMedia: (): MediaSource | null => {
        const image = imageRef.current
        if (image) return { kind: "image", image }
        return { kind: "video", video }
      },
      getUpload: () => uploadRef.current,
      onFps: setFps,
      onReady: () => setPhase("ready"),
      onError: (notice) => {
        setPhase((current) => (current === "ready" ? current : "error"))
        pushNotice(notice)
      },
    })
    engineRef.current = engine
    void engine.start()

    return () => {
      recordingRef.current?.stop()
      clearTimer()
      engine.stop()
      engineRef.current = null
      stopStream(video)
      uploadRef.current?.close()
      uploadRef.current = null
      if (mediaUrlRef.current) URL.revokeObjectURL(mediaUrlRef.current)
      if (backdropUrlRef.current) URL.revokeObjectURL(backdropUrlRef.current)
    }
  }, [clearTimer, pushNotice])

  useEffect(() => {
    engineRef.current?.reset()
  }, [settings.mirror, source])

  const startCamera = useCallback(async () => {
    if (source === "camera") {
      stopRecording()
      showSample()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      pushNotice(noticeNoCamera())
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })
      const video = videoRef.current
      if (!video) {
        for (const track of stream.getTracks()) track.stop()
        return
      }
      stopRecording()
      imageRef.current = null
      revokeMediaUrl()
      stopStream(video)
      video.onerror = null
      video.srcObject = stream
      video.muted = true
      video.loop = false
      await video.play()
      setNeedsGesture(false)
      setSource("camera")
      setMediaName(null)
      setSettings((current) => ({ ...current, mirror: true }))
      engineRef.current?.reset()
    } catch (error) {
      pushNotice(noticeForCameraError(error))
    }
  }, [pushNotice, revokeMediaUrl, showSample, source, stopRecording])

  const openMediaPicker = useCallback(() => {
    mediaInputRef.current?.click()
  }, [])

  const onMediaFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      stopRecording()
      const url = URL.createObjectURL(file)
      revokeMediaUrl()
      mediaUrlRef.current = url
      if (file.type.startsWith("image/")) {
        try {
          const image = await loadImage(url)
          imageRef.current = image
          const video = videoRef.current
          if (video) {
            video.onerror = null
            stopStream(video)
            video.removeAttribute("src")
          }
          setSource("image")
          setMediaName(file.name)
          setNeedsGesture(false)
          setSettings((current) => ({ ...current, mirror: false }))
          engineRef.current?.reset()
        } catch {
          revokeMediaUrl()
          pushNotice(noticeBadFile("media"))
        }
        return
      }
      imageRef.current = null
      setSource("video")
      setMediaName(file.name)
      setSettings((current) => ({ ...current, mirror: false }))
      playUrl(url, true)
      engineRef.current?.reset()
    },
    [playUrl, pushNotice, revokeMediaUrl, stopRecording],
  )

  const openBackdropPicker = useCallback(() => {
    backdropInputRef.current?.click()
  }, [])

  const onBackdropFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      try {
        const bitmap = await createImageBitmap(file)
        uploadRef.current?.close()
        uploadRef.current = bitmap
        if (backdropUrlRef.current) URL.revokeObjectURL(backdropUrlRef.current)
        const url = URL.createObjectURL(file)
        backdropUrlRef.current = url
        setBackdropUrl(url)
        setBackdropName(file.name)
        setSettings((current) => ({ ...current, backdrop: { kind: "upload" } }))
      } catch {
        pushNotice(noticeBadFile("backdrop"))
      }
    },
    [pushNotice],
  )

  const setBackdrop = useCallback((choice: BackdropChoice) => {
    setSettings((current) => ({ ...current, backdrop: choice }))
  }, [])

  const playGesture = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    void video.play().then(
      () => setNeedsGesture(false),
      () => setNeedsGesture(true),
    )
  }, [])

  const snapshot = useCallback(async () => {
    const canvas = afterRef.current
    if (!canvas || phase !== "ready") return
    const blob = await canvasToPng(canvas)
    if (!blob) return
    downloadBlob(
      blob,
      `dahling-booth-${fileTag(settingsRef.current.framing)}-${timestamp()}.png`,
    )
  }, [phase])

  const toggleRecord = useCallback(async () => {
    if (recordingRef.current) {
      recordingRef.current.stop()
      return
    }
    const canvas = afterRef.current
    if (!canvas || phase !== "ready") return
    const handle = await startClip({
      canvas,
      withMic: micRef.current,
      filename: `dahling-booth-${fileTag(settingsRef.current.framing)}-${timestamp()}.webm`,
      maxSeconds: MAX_RECORD_SECONDS,
      onMicDenied: () => pushNotice(noticeMicDenied()),
      onDone: () => {
        recordingRef.current = null
        setRecording(false)
        clearTimer()
      },
    })
    if (!handle) {
      pushNotice(noticeForCapability("recorder"))
      setCanRecord(false)
      return
    }
    recordingRef.current = handle
    setRecording(true)
    setRecordSeconds(0)
    clearTimer()
    timerRef.current = window.setInterval(() => {
      setRecordSeconds((value) => value + 1)
    }, 1000)
  }, [clearTimer, phase, pushNotice])

  const patch = useCallback((partial: Partial<EngineSettings>) => {
    setSettings((current) => ({ ...current, ...partial }))
  }, [])

  return {
    videoRef,
    beforeRef,
    afterRef,
    glRef,
    finderRef,
    mediaInputRef,
    backdropInputRef,
    posterUrl,
    phase,
    fps,
    source,
    mediaName,
    needsGesture,
    notices,
    dismissNotice,
    recording,
    recordSeconds,
    recordClock: formatClock(recordSeconds),
    canRecord,
    split,
    setSplit,
    mic,
    setMic,
    settings,
    patch,
    setBackdrop,
    backdropName,
    backdropUrl,
    startCamera,
    showSample,
    openMediaPicker,
    onMediaFile,
    openBackdropPicker,
    onBackdropFile,
    playGesture,
    snapshot,
    toggleRecord,
    maxRecordSeconds: MAX_RECORD_SECONDS,
  }
}
