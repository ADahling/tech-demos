import * as THREE from "three"

import { DEPTH_FOV } from "./brand"
import { blurDepth, smoothDepth, toLogDepth } from "./depth"

export type PhotoMesh = {
  geometry: THREE.BufferGeometry
  z: Float32Array
  width: number
  height: number
  focal: number
  /** Depth of the foreground, in metres, used to size balls and the camera. */
  zSubject: number
  /** Plane the photo's pixels share in x and y. Depth only moves z. */
  zPlane: number
}

/**
 * A photo pulled into a relief. playbanana3 (MIT, Shikhar Mishra) maps a pixel
 * through ((x+0.5−W/2)/f, −(y+0.5−H/2)/f). Those x and y stay on one plane and
 * depth only moves z. An orthographic camera keeps that sheet from stretching.
 */
export function buildPhotoMesh(depthU: Float32Array, width: number, height: number): PhotoMesh {
  // A short edge-aware pass, then a one-pixel bevel. A wide blur turned the dogs into a halo.
  const softened = smoothDepth(depthU, width, height, 1, 0.03)
  const smoothed = blurDepth(softened, width, height, 1)
  const L = toLogDepth(smoothed)
  const focal = width / 2 / Math.tan(THREE.MathUtils.degToRad(DEPTH_FOV) / 2)
  const geometry = new THREE.PlaneGeometry(1, 1, width - 1, height - 1)
  const position = geometry.getAttribute("position")
  const z = new Float32Array(width * height)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      z[p] = Number.isFinite(L[p]) ? Math.exp(L[p] ?? 0) : 1
    }
  }
  const samples: number[] = []
  for (let p = 0; p < z.length; p += 7) samples.push(z[p] ?? 1)
  samples.sort((a, b) => a - b)
  const zSubject = samples[Math.floor(samples.length * 0.22)] ?? 1.5

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      const depth = z[p] ?? 1
      position.setXYZ(
        p,
        ((x + 0.5 - width / 2) / focal) * zSubject,
        -((y + 0.5 - height / 2) / focal) * zSubject,
        -depth,
      )
    }
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
  const normals = geometry.getAttribute("normal")
  for (let i = 0; i < normals.count; i++) {
    if (normals.getZ(i) < 0) normals.setXYZ(i, -normals.getX(i), -normals.getY(i), -normals.getZ(i))
  }
  normals.needsUpdate = true
  geometry.computeBoundingSphere()

  return { geometry, z, width, height, focal, zSubject, zPlane: zSubject }
}
