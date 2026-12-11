import { expect, test } from "bun:test"

import { noticeForCameraError, noticeForCapability, noticeNoCamera } from "./notices.ts"

test("a missing camera API has its own notice", () => {
  expect(noticeNoCamera().title).toBe("No camera in this browser")
})

test("a denied permission is explained without a stack trace", () => {
  const notice = noticeForCameraError(new DOMException("blocked", "NotAllowedError"))
  expect(notice.title).toBe("Camera permission is off")
  expect(notice.body).not.toContain("NotAllowedError")
})

test("an unknown camera failure still stays on-brand", () => {
  const notice = noticeForCameraError(new Error("nope"))
  expect(notice.id).toBe("camera")
  expect(notice.body.toLowerCase()).toContain("sample reel")
})

test("capability notices cover webgl, wasm, and recording", () => {
  expect(noticeForCapability("webgl").title).toContain("browser")
  expect(noticeForCapability("wasm").body.toLowerCase()).toContain("webassembly")
  expect(noticeForCapability("recorder").body.toLowerCase()).toContain("snapshot")
})
