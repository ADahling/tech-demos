import { describe, expect, test } from "bun:test"

import { crc32, zipStore } from "@/lib/zip"

describe("zipStore", () => {
  test("crc32 matches the standard check value", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926)
  })

  test("writes a store-method archive a zipper can read", () => {
    const archive = zipStore([{ name: "hello.txt", data: new TextEncoder().encode("hello dahling") }])
    expect(archive[0]).toBe(0x50)
    expect(archive[1]).toBe(0x4b)
    const path = `/tmp/dahling-zip-test-${Date.now()}.zip`
    Bun.write(path, archive)
    const listing = Bun.spawnSync(["unzip", "-p", path, "hello.txt"])
    expect(listing.exitCode).toBe(0)
    expect(new TextDecoder().decode(listing.stdout)).toBe("hello dahling")
  })
})
