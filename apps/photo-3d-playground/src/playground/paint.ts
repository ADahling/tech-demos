import * as THREE from "three"

import type { PaintHit } from "./balls"

const MAX_SPLATS = 36
const PARTICLES = 900
const PER_HIT = 36

function blotTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")
  if (!g) return new THREE.CanvasTexture(c)
  g.clearRect(0, 0, 128, 128)
  g.fillStyle = "white"
  const blobs = [
    [64, 62, 40],
    [48, 70, 22],
    [82, 58, 24],
    [60, 86, 18],
    [74, 40, 16],
    [40, 48, 12],
  ]
  for (const [x, y, r] of blobs) {
    g.beginPath()
    g.arc(x ?? 64, y ?? 64, r ?? 10, 0, Math.PI * 2)
    g.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createPaint(scene: THREE.Scene) {
  const map = blotTexture()
  const geo = new THREE.CircleGeometry(1, 20)
  const splats: THREE.Mesh[] = []
  const pos = new Float32Array(PARTICLES * 3).fill(1e6)
  const col = new Float32Array(PARTICLES * 3)
  const vel = new Float32Array(PARTICLES * 3)
  const life = new Float32Array(PARTICLES)
  let next = 0
  let alive = 0
  const pointsGeo = new THREE.BufferGeometry()
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3))
  pointsGeo.setAttribute("color", new THREE.BufferAttribute(col, 3))
  pointsGeo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(PARTICLES * 2), 2))
  const pointsMat = new THREE.PointsMaterial({
    size: 0.06,
    map,
    alphaTest: 0.4,
    vertexColors: true,
    sizeAttenuation: true,
    transparent: true,
    depthWrite: false,
  })
  const points = new THREE.Points(pointsGeo, pointsMat)
  points.frustumCulled = false
  scene.add(points)
  const tmp = new THREE.Vector3()
  const gravity = new THREE.Vector3(0, -1, 0)

  function dropSplat(point: THREE.Vector3, normal: THREE.Vector3, color: THREE.Color, radius: number) {
    if (splats.length >= MAX_SPLATS) {
      const old = splats.shift()
      if (old) {
        scene.remove(old)
        const material = old.material
        if (!Array.isArray(material)) material.dispose()
      }
    }
    const material = new THREE.MeshBasicMaterial({
      map,
      color,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
    const mesh = new THREE.Mesh(geo, material)
    mesh.scale.setScalar(radius)
    mesh.position.copy(point).addScaledVector(normal, radius * 0.04)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
    mesh.rotateZ(Math.random() * Math.PI * 2)
    scene.add(mesh)
    splats.push(mesh)
  }

  return {
    add(hit: PaintHit) {
      const { point, normal, color, velocity, unit } = hit
      const radius = (0.18 + Math.random() * 0.12) * unit
      dropSplat(point, normal, color, radius)
      tmp.copy(gravity).addScaledVector(normal, -gravity.dot(normal))
      if (tmp.lengthSq() > 0.04) {
        tmp.normalize()
        for (let i = 0; i < 3; i++) {
          const drip = point.clone().addScaledVector(tmp, radius * (0.7 + i * 0.55))
          drip.addScaledVector(normal, radius * 0.03)
          dropSplat(drip, normal, color, radius * (0.28 - i * 0.05))
        }
      }
      pointsMat.size = Math.max(2.5, 14 * unit)
      const refl = velocity.clone().addScaledVector(normal, -2 * velocity.dot(normal)).normalize()
      for (let k = 0; k < PER_HIT; k++) {
        const i = next
        next = (next + 1) % PARTICLES
        tmp.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
        tmp.addScaledVector(normal, -tmp.dot(normal))
        if (tmp.lengthSq() < 1e-6) tmp.set(1, 0, 0)
        tmp.normalize()
        const side = (0.5 + 2.8 * Math.random() ** 1.4) * unit
        const out = (0.4 + 2.2 * Math.random()) * unit
        const back = 1.2 * Math.random() * unit
        vel[i * 3] = tmp.x * side + normal.x * out + refl.x * back
        vel[i * 3 + 1] = tmp.y * side + normal.y * out + refl.y * back
        vel[i * 3 + 2] = tmp.z * side + normal.z * out + refl.z * back
        pos[i * 3] = point.x + normal.x * 0.02 * unit
        pos[i * 3 + 1] = point.y + normal.y * 0.02 * unit
        pos[i * 3 + 2] = point.z + normal.z * 0.02 * unit
        const shade = 0.75 + 0.45 * Math.random()
        col[i * 3] = color.r * shade
        col[i * 3 + 1] = color.g * shade
        col[i * 3 + 2] = color.b * shade
        life[i] = 0.28 + 0.45 * Math.random()
      }
      alive = PARTICLES
      const colorAttr = pointsGeo.getAttribute("color")
      if (colorAttr) colorAttr.needsUpdate = true
    },
    step(dt: number, unit: number) {
      if (!alive) return
      alive = 0
      const g = 9.81 * unit * dt
      for (let i = 0; i < PARTICLES; i++) {
        const remaining = life[i] ?? 0
        if (remaining <= 0) continue
        life[i] = remaining - dt
        if ((life[i] ?? 0) <= 0) {
          pos[i * 3] = 1e6
          pos[i * 3 + 1] = 1e6
          pos[i * 3 + 2] = 1e6
          continue
        }
        vel[i * 3 + 1] = (vel[i * 3 + 1] ?? 0) - g
        pos[i * 3] = (pos[i * 3] ?? 0) + (vel[i * 3] ?? 0) * dt
        pos[i * 3 + 1] = (pos[i * 3 + 1] ?? 0) + (vel[i * 3 + 1] ?? 0) * dt
        pos[i * 3 + 2] = (pos[i * 3 + 2] ?? 0) + (vel[i * 3 + 2] ?? 0) * dt
        alive++
      }
      const position = pointsGeo.getAttribute("position")
      if (position) position.needsUpdate = true
    },
    clear() {
      for (const mesh of splats) {
        scene.remove(mesh)
        const material = mesh.material
        if (!Array.isArray(material)) material.dispose()
      }
      splats.length = 0
      life.fill(0)
      pos.fill(1e6)
      alive = 0
      const position = pointsGeo.getAttribute("position")
      if (position) position.needsUpdate = true
    },
    dispose() {
      this.clear()
      scene.remove(points)
      pointsGeo.dispose()
      pointsMat.dispose()
      map.dispose()
      geo.dispose()
    },
  }
}
