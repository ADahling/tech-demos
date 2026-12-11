import { Euler, Vector2, Vector3, type PerspectiveCamera } from "three"

const FORWARD_KEYS = new Set(["KeyW", "ArrowUp"])
const BACK_KEYS = new Set(["KeyS", "ArrowDown"])
const LEFT_KEYS = new Set(["KeyA", "ArrowLeft"])
const RIGHT_KEYS = new Set(["KeyD", "ArrowRight"])
const UP_KEYS = new Set(["KeyE", "Space"])
const DOWN_KEYS = new Set(["KeyQ", "ShiftLeft", "ShiftRight"])

/**
 * Free-fly controls: drag to look (mouse or one finger), WASD/arrows to move,
 * E/Space and Q/Shift for height, pinch to dolly, plus an external joystick
 * vector fed by the on-screen stick on touch devices.
 */
export class FlyControls {
  /** Set by the on-screen joystick: x strafes, y walks forward. Range -1..1. */
  joystick = new Vector2()
  /** Units per second; the engine scales this to the scene size. */
  speed = 1
  enabled = true
  /** Fires on the first meaningful interaction, to dismiss the hint toast. */
  onFirstInput?: () => void

  private readonly camera: PerspectiveCamera
  private readonly keys = new Set<string>()
  private readonly euler = new Euler(0, 0, 0, "YXZ")
  private readonly velocity = new Vector3()
  private pointers = new Map<number, Vector2>()
  private pinchDistance = 0
  private pinchDolly = 0
  private sawInput = false
  private readonly disposers: (() => void)[] = []

  constructor(camera: PerspectiveCamera, dom: HTMLElement) {
    this.camera = camera

    const listen = <K extends keyof HTMLElementEventMap>(
      target: HTMLElement | Window,
      type: K | string,
      handler: (event: never) => void,
      options?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, handler as EventListener, options)
      this.disposers.push(() =>
        target.removeEventListener(type, handler as EventListener),
      )
    }

    listen(dom, "pointerdown", (event: PointerEvent) => {
      if (!this.enabled) return
      dom.setPointerCapture(event.pointerId)
      this.pointers.set(event.pointerId, new Vector2(event.clientX, event.clientY))
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()]
        this.pinchDistance = a.distanceTo(b)
      }
    })
    listen(dom, "pointermove", (event: PointerEvent) => {
      const prev = this.pointers.get(event.pointerId)
      if (!prev || !this.enabled) return
      const next = new Vector2(event.clientX, event.clientY)
      if (this.pointers.size === 1) {
        const dx = next.x - prev.x
        const dy = next.y - prev.y
        this.rotate(dx, dy)
        if (Math.abs(dx) + Math.abs(dy) > 3) this.markInput()
      }
      this.pointers.set(event.pointerId, next)
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()]
        const distance = a.distanceTo(b)
        this.pinchDolly += (distance - this.pinchDistance) * 0.01
        this.pinchDistance = distance
        this.markInput()
      }
    })
    const release = (event: PointerEvent) => {
      this.pointers.delete(event.pointerId)
    }
    listen(dom, "pointerup", release)
    listen(dom, "pointercancel", release)
    listen(dom, "contextmenu", (event: Event) => event.preventDefault())

    listen(window, "keydown", (event: KeyboardEvent) => {
      if (event.repeat) return
      this.keys.add(event.code)
      if (!event.code.startsWith("Shift")) this.markInput()
    })
    listen(window, "keyup", (event: KeyboardEvent) => {
      this.keys.delete(event.code)
    })
    listen(window, "blur", () => this.keys.clear())
  }

  private markInput() {
    if (this.sawInput) return
    this.sawInput = true
    this.onFirstInput?.()
  }

  private rotate(dx: number, dy: number) {
    this.euler.setFromQuaternion(this.camera.quaternion)
    this.euler.y -= dx * 0.0032
    this.euler.x -= dy * 0.0032
    this.euler.x = Math.max(-1.45, Math.min(1.45, this.euler.x))
    this.camera.quaternion.setFromEuler(this.euler)
  }

  private axis(positive: Set<string>, negative: Set<string>): number {
    let value = 0
    for (const key of this.keys) {
      if (positive.has(key)) value += 1
      if (negative.has(key)) value -= 1
    }
    return Math.max(-1, Math.min(1, value))
  }

  /** Keeps the camera inside a sphere around the scene. */
  update(dt: number, boundsCenter: Vector3, boundsRadius: number) {
    if (!this.enabled) {
      this.velocity.multiplyScalar(0)
      this.pinchDolly = 0
      return
    }
    const forwardInput =
      this.axis(FORWARD_KEYS, BACK_KEYS) + this.joystick.y + this.pinchDolly * 8
    const strafeInput = this.axis(RIGHT_KEYS, LEFT_KEYS) + this.joystick.x
    const riseInput = this.axis(UP_KEYS, DOWN_KEYS)
    if (Math.abs(this.joystick.x) + Math.abs(this.joystick.y) > 0.2) {
      this.markInput()
    }
    this.pinchDolly *= Math.pow(0.0001, dt) // decay the pinch impulse

    const forward = new Vector3()
    this.camera.getWorldDirection(forward)
    const right = new Vector3().crossVectors(forward, this.camera.up).normalize()

    const target = new Vector3()
      .addScaledVector(forward, forwardInput)
      .addScaledVector(right, strafeInput)
      .addScaledVector(this.camera.up, riseInput)
    if (target.lengthSq() > 1) target.normalize()
    target.multiplyScalar(this.speed)

    const smoothing = 1 - Math.pow(0.0005, dt)
    this.velocity.lerp(target, smoothing)
    this.camera.position.addScaledVector(this.velocity, dt)

    const fromCenter = this.camera.position.clone().sub(boundsCenter)
    const maxDistance = boundsRadius * 2
    if (fromCenter.length() > maxDistance) {
      this.camera.position
        .copy(boundsCenter)
        .addScaledVector(fromCenter.normalize(), maxDistance)
    }
  }

  halt() {
    this.velocity.set(0, 0, 0)
    this.pinchDolly = 0
    this.keys.clear()
  }

  dispose() {
    for (const dispose of this.disposers) dispose()
  }
}
