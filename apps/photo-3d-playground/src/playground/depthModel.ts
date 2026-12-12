import * as ort from "onnxruntime-web"

import { absoluteUrl } from "./assets"
import { disparityToU, meshSize, resample } from "./depth"
import type { DepthGrid } from "./depth"

let sessionPromise: Promise<ort.InferenceSession> | null = null
let configured = false

function configure(): void {
  if (configured) return
  configured = true
  ort.env.wasm.numThreads = 1
  ort.env.wasm.wasmPaths = absoluteUrl("runtime/ort/")
}

function modelInputSize(imageWidth: number, imageHeight: number): { width: number; height: number } {
  const scale = 518 / Math.max(imageWidth, imageHeight)
  const width = Math.max(14, Math.floor(imageWidth * scale / 14) * 14)
  const height = Math.max(14, Math.floor(imageHeight * scale / 14) * 14)
  return { width, height }
}

function imageToTensor(image: CanvasImageSource, width: number, height: number): ort.Tensor {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) throw new Error("Could not read the photo")
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height).data
  const data = new Float32Array(3 * width * height)
  const mean = [0.485, 0.456, 0.406]
  const std = [0.229, 0.224, 0.225]
  const plane = width * height
  for (let i = 0, p = 0; i < pixels.length; i += 4, p++) {
    for (let c = 0; c < 3; c++) {
      const channel = pixels[i + c] ?? 0
      const m = mean[c] ?? 0
      const s = std[c] ?? 1
      data[c * plane + p] = (channel / 255 - m) / s
    }
  }
  return new ort.Tensor("float32", data, [1, 3, height, width])
}

async function session(): Promise<ort.InferenceSession> {
  configure()
  if (!sessionPromise) {
    sessionPromise = ort.InferenceSession.create(
      absoluteUrl("runtime/models/depth-anything-v2-small/onnx/model_quantized.onnx"),
      { executionProviders: ["wasm"], graphOptimizationLevel: "all" },
    ).catch((error: unknown) => {
      sessionPromise = null
      throw error
    })
  }
  return sessionPromise
}

/** Run Depth Anything V2 Small in the browser. Nothing is uploaded. */
export async function estimateDepth(
  image: CanvasImageSource,
  imageWidth: number,
  imageHeight: number,
  onStatus: (label: string) => void,
  longSide?: number,
): Promise<DepthGrid> {
  onStatus("Loading the depth model…")
  const runner = await session()
  const inputSize = modelInputSize(imageWidth, imageHeight)
  onStatus("Reading the shape of the photo…")
  await new Promise((resolve) => window.requestAnimationFrame(resolve))
  const tensor = imageToTensor(image, inputSize.width, inputSize.height)
  onStatus("Finding the depth…")
  const output = await runner.run({ pixel_values: tensor })
  const predicted = output.predicted_depth
  if (!predicted) throw new Error("The depth model returned nothing")
  const dims = predicted.dims
  const height = dims.length === 3 ? dims[1] : dims[0]
  const width = dims.length === 3 ? dims[2] : dims[1]
  if (!width || !height) throw new Error("The depth model returned an empty map")
  const values = predicted.data as Float32Array
  const u = disparityToU(values)
  const target = meshSize(imageWidth, imageHeight, longSide)
  return {
    u: resample(u, width, height, target.width, target.height),
    width: target.width,
    height: target.height,
  }
}
