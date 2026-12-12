// Ball collisions are adapted from playbanana3
// (https://github.com/xikhar/playbanana3), Copyright (c) 2026 Shikhar Mishra.
// MIT License — see THIRD_PARTY.md.
import * as THREE from "three"

import { GLOW_COLORS, PAINT_COLORS } from "./brand"
import type { PhotoMesh } from "./mesh"

const MAX_SOLID = 16
const RESTITUTION = 0.72
const STEP = 1 / 120

export type ThrowKind = "glow" | "paint"

type Surface = {
  z: Float32Array
  W: number
  H: number
  f: number
  unit: number
  floor: number
  xMin: number
  xMax: number
  zNear: number
  zPlane: number
}

type Ball = {
  mesh: THREE.Object3D
  v: THREE.Vector3
  w: THREE.Vector3
  r: number
  still: number
  asleep: boolean
  age: number
  kind: ThrowKind
  rgb: THREE.Color
  own: THREE.Material[]
  dead: boolean
}

function glowOrbTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")
  if (!g) return new THREE.CanvasTexture(c)
  const gr = g.createRadialGradient(48, 44, 2, 64, 64, 62)
  gr.addColorStop(0, "#ffffff")
  gr.addColorStop(0.42, "#fff6fb")
  gr.addColorStop(1, "#c8c8c8")
  g.fillStyle = gr
  g.beginPath()
  g.arc(64, 64, 62, 0, Math.PI * 2)
  g.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function haloTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")
  if (!g) return new THREE.CanvasTexture(c)
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, "rgba(255,255,255,1)")
  gr.addColorStop(0.16, "rgba(255,255,255,0.85)")
  gr.addColorStop(0.42, "rgba(255,255,255,0.22)")
  gr.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export type PaintHit = {
  point: THREE.Vector3
  normal: THREE.Vector3
  color: THREE.Color
  velocity: THREE.Vector3
  unit: number
}

export function createBalls(scene: THREE.Scene, onPaint: (hit: PaintHit) => void) {
  const balls: Ball[] = []
  let surf: Surface | null = null
  let acc = 0
  let glowCursor = 0
  let paintCursor = 0
  const halo = haloTexture()
  const geo = new THREE.SphereGeometry(1, 28, 18)

  const S = new THREE.Vector3()
  const A = new THREE.Vector3()
  const B = new THREE.Vector3()
  const n = new THREE.Vector3()
  const best = new THREE.Vector3()
  const d = new THREE.Vector3()
  const vt = new THREE.Vector3()
  const axis = new THREE.Vector3()

  const depthAt = (x: number, y: number) => {
    if (!surf || x < 0 || y < 0 || x >= surf.W || y >= surf.H) return 0
    return surf.z[y * surf.W + x] ?? 0
  }
  const unproject = (x: number, y: number, z: number, out: THREE.Vector3) => {
    if (!surf) return out
    return out.set(
      ((x + 0.5 - surf.W / 2) / surf.f) * surf.zPlane,
      -((y + 0.5 - surf.H / 2) / surf.f) * surf.zPlane,
      -z,
    )
  }

  function normalAt(x: number, y: number, z: number) {
    if (!surf) return
    const s = 2
    const zl = depthAt(x - s, y)
    const zr = depthAt(x + s, y)
    const zu = depthAt(x, y - s)
    const zd = depthAt(x, y + s)
    const ok = (v: number) => v > 0 && Math.abs(v - z) < 0.25 * z
    if (ok(zl) && ok(zr) && ok(zu) && ok(zd)) {
      unproject(x + s, y, zr, A).sub(unproject(x - s, y, zl, B))
      const ax = A.x
      const ay = A.y
      const az = A.z
      unproject(x, y + s, zd, A).sub(unproject(x, y - s, zu, B))
      n.set(ay * A.z - az * A.y, az * A.x - ax * A.z, ax * A.y - ay * A.x)
      if (n.lengthSq() > 1e-12) {
        n.normalize()
        if (n.dot(S) > 0) n.negate()
        return
      }
    }
    n.copy(S).negate().normalize()
  }

  function collide(b: Ball): boolean {
    if (!surf) return false
    const P = b.mesh.position
    const r = b.r
    const zs = -P.z
    if (zs < 0.05) return false
    const px = (P.x / surf.zPlane) * surf.f + surf.W / 2
    const py = (-P.y / surf.zPlane) * surf.f + surf.H / 2
    const rp = Math.min(60, (r / surf.zPlane) * surf.f)
    const thick = Math.max(4 * r, 0.3 * surf.unit)
    let deepest = Infinity
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const x = Math.round(px + i * rp * 0.5)
        const y = Math.round(py + j * rp * 0.5)
        const z = depthAt(x, y)
        if (z <= 0) continue
        unproject(x, y, z, S)
        normalAt(x, y, z)
        d.copy(P).sub(S)
        const pd = d.dot(n)
        if (pd >= r || pd < -thick) continue
        if (d.addScaledVector(n, -pd).lengthSq() > 2.2 * r * r) continue
        if (pd < deepest) {
          deepest = pd
          best.copy(n)
        }
      }
    }
    if (deepest === Infinity) return false
    P.addScaledVector(best, r - deepest)
    const vn = b.v.dot(best)
    if (vn < 0) {
      const e = vn > -0.6 * surf.unit ? 0 : RESTITUTION
      b.v.addScaledVector(best, -(1 + e) * vn)
    }
    vt.copy(b.v).addScaledVector(best, -b.v.dot(best))
    b.v.addScaledVector(vt, -0.015)
    axis.crossVectors(best, vt)
    b.w.copy(axis).multiplyScalar(1 / r)
    return true
  }

  function plane(b: Ball, nx: number, ny: number, nz: number, over: number): boolean {
    if (!surf || over <= 0) return false
    best.set(nx, ny, nz)
    b.mesh.position.addScaledVector(best, over)
    const vn = b.v.dot(best)
    if (vn < 0) b.v.addScaledVector(best, -(1 + (vn > -0.6 * surf.unit ? 0 : RESTITUTION)) * vn)
    vt.copy(b.v).addScaledVector(best, -b.v.dot(best))
    b.v.addScaledVector(vt, -0.015)
    b.w.crossVectors(best, vt).multiplyScalar(1 / b.r)
    return true
  }

  function fence(b: Ball): boolean {
    if (!surf) return false
    const P = b.mesh.position
    const r = b.r
    const hit = plane(b, 0, 1, 0, surf.floor + r - P.y)
    plane(b, 1, 0, 0, surf.xMin + r - P.x)
    plane(b, -1, 0, 0, P.x - (surf.xMax - r))
    if (b.v.z > 0) plane(b, 0, 0, -1, P.z - (-surf.zNear - r))
    return hit
  }

  function remove(i: number) {
    const b = balls[i]
    if (!b) return
    scene.remove(b.mesh)
    for (const material of b.own) material.dispose()
    balls.splice(i, 1)
  }

  function stepOnce(dt: number) {
    if (!surf) return
    const g = 9.81 * surf.unit
    for (const b of balls) {
      if (b.asleep) continue
      b.v.y -= g * dt
      b.mesh.position.addScaledVector(b.v, dt)
      if (b.kind === "paint") {
        const incoming = b.v.clone()
        if (collide(b)) {
          onPaint({
            point: b.mesh.position.clone().addScaledVector(best, -b.r),
            normal: best.clone(),
            color: b.rgb.clone(),
            velocity: incoming,
            unit: surf.unit,
          })
          b.dead = true
        } else if (b.mesh.position.y < surf.floor || b.mesh.position.x < surf.xMin || b.mesh.position.x > surf.xMax) {
          b.dead = true
        }
        b.age += dt
        if (b.age > 6) b.dead = true
        continue
      }
      let hit = collide(b)
      hit = fence(b) || hit
      const wl = b.w.length()
      if (wl > 1e-4) b.mesh.rotateOnWorldAxis(axis.copy(b.w).multiplyScalar(1 / wl), wl * dt)
      b.still = hit && b.v.lengthSq() < 0.01 * surf.unit * surf.unit ? b.still + dt : 0
      if (b.still > 0.6) {
        b.asleep = true
        b.v.set(0, 0, 0)
        b.w.set(0, 0, 0)
      }
      b.age += dt
    }
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i]
        const c = balls[j]
        if (!a || !c || a.kind === "paint" || c.kind === "paint") continue
        d.copy(c.mesh.position).sub(a.mesh.position)
        const dist = d.length()
        const min = a.r + c.r
        if (dist >= min || dist < 1e-6) continue
        d.multiplyScalar(1 / dist)
        const push = (min - dist) / 2
        a.mesh.position.addScaledVector(d, -push)
        c.mesh.position.addScaledVector(d, push)
        const rel = c.v.dot(d) - a.v.dot(d)
        if (rel < 0) {
          a.v.addScaledVector(d, rel * 0.9)
          c.v.addScaledVector(d, -rel * 0.9)
          a.asleep = false
          c.asleep = false
          a.still = 0
          c.still = 0
        }
      }
    }
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]
      if (!b || !surf) continue
      const lim = 80 * surf.unit
      if (b.dead || b.mesh.position.lengthSq() > lim * lim || b.age > 40) remove(i)
    }
  }

  return {
    setSurface(photo: PhotoMesh) {
      const xs: number[] = []
      const ys: number[] = []
      const zs: number[] = []
      for (let y = 0; y < photo.height; y += 6) {
        for (let x = 0; x < photo.width; x += 6) {
          const z = photo.z[y * photo.width + x] ?? 0
          if (z <= 0) continue
          xs.push(((x + 0.5 - photo.width / 2) / photo.focal) * photo.zPlane)
          ys.push(-((y + 0.5 - photo.height / 2) / photo.focal) * photo.zPlane)
          zs.push(z)
        }
      }
      xs.sort((a, b) => a - b)
      ys.sort((a, b) => a - b)
      zs.sort((a, b) => a - b)
      const q = (arr: number[], f: number) => (arr.length ? (arr[Math.floor((arr.length - 1) * f)] ?? 0) : 0)
      const unit = photo.zSubject / 3.2
      surf = {
        z: photo.z,
        W: photo.width,
        H: photo.height,
        f: photo.focal,
        unit,
        floor: q(ys, 0.02),
        xMin: q(xs, 0.02),
        xMax: q(xs, 0.98),
        zNear: q(zs, 0.04) * 1.08,
        zPlane: photo.zPlane,
      }
      for (const b of balls) {
        b.asleep = false
        b.still = 0
      }
    },
    get unit() {
      return surf?.unit ?? 1
    },
    clear() {
      while (balls.length) remove(balls.length - 1)
    },
    throwBall(origin: THREE.Vector3, dir: THREE.Vector3, kind: ThrowKind) {
      if (!surf) return
      const solid = balls.filter((b) => b.kind !== "paint")
      if (kind !== "paint" && solid.length >= MAX_SOLID) {
        const oldest = solid[0]
        if (oldest) remove(balls.indexOf(oldest))
      }
      const u = surf.unit
      const r = (kind === "paint" ? 0.055 : 0.16) * u
      const palette = kind === "glow" ? GLOW_COLORS : PAINT_COLORS
      const cursor = kind === "glow" ? glowCursor++ : paintCursor++
      const hex = palette[cursor % palette.length] ?? palette[0]
      const rgb = new THREE.Color(hex)
      const own: THREE.Material[] = []
      const body =
        kind === "glow"
          ? new THREE.MeshBasicMaterial({
              map: glowOrbTexture(),
              color: rgb.clone().lerp(new THREE.Color("#ffffff"), 0.25),
              toneMapped: false,
            })
          : new THREE.MeshStandardMaterial({
              color: rgb,
              emissive: rgb,
              emissiveIntensity: 0.85,
              roughness: 0.4,
              metalness: 0.02,
            })
      own.push(body)
      const mesh = new THREE.Mesh(geo, body)
      mesh.castShadow = true
      mesh.scale.setScalar(r)
      if (kind === "glow") {
        const sm = new THREE.SpriteMaterial({
          map: halo,
          color: rgb,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          transparent: true,
          toneMapped: false,
        })
        const sp = new THREE.Sprite(sm)
        sp.renderOrder = 2
        sp.scale.setScalar(5.5)
        mesh.add(sp)
        own.push(sm)
        const light = new THREE.PointLight(rgb, 8 * u * u, 6 * u, 2)
        mesh.add(light)
      }
      mesh.position.copy(origin).addScaledVector(dir, 0.4 * u)
      scene.add(mesh)
      const v = dir.clone().multiplyScalar((kind === "paint" ? 16 : 9) * u)
      v.y += (kind === "paint" ? 1.1 : 2) * u
      balls.push({
        mesh,
        v,
        w: new THREE.Vector3((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 8),
        r,
        still: 0,
        asleep: false,
        age: 0,
        kind,
        rgb,
        own,
        dead: false,
      })
    },
    step(dt: number) {
      if (!surf || !balls.length) return
      acc = Math.min(acc + dt, 0.05)
      while (acc >= STEP) {
        stepOnce(STEP)
        acc -= STEP
      }
    },
  }
}
