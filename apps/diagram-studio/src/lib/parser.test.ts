import { describe, expect, test } from "bun:test"

import { parsePlainWords } from "@/lib/parser"

describe("parsePlainWords", () => {
  test("timeline with dates, sublabels, and a major flag", () => {
    const r = parsePlainWords("timeline: 2019 idea, 2021 prototype (first users), 2024 launch!", "quadrant")
    expect(r.ok).toBe(true)
    if (!r.ok || r.doc.type !== "timeline") throw new Error("expected timeline")
    expect(r.doc.events).toHaveLength(3)
    expect(r.doc.events[0]).toMatchObject({ date: "2019", label: "Idea", major: false })
    expect(r.doc.events[1].sublabel).toBe("first users")
    expect(r.doc.events[2]).toMatchObject({ label: "Launch", major: true })
  })

  test("timeline without dates gets step numbers and a final major", () => {
    const r = parsePlainWords("idea, prototype, launch", "timeline")
    if (!r.ok || r.doc.type !== "timeline") throw new Error("expected timeline")
    expect(r.doc.events[0].date).toBe("Step 1")
    expect(r.doc.events[2].major).toBe(true)
  })

  test("architecture chains, kinds, labels, and roles", () => {
    const r = parsePlainWords("arch: browser (reader) -> cdn -> app!; app -> parser: parse; app --> presets", "timeline")
    if (!r.ok || r.doc.type !== "architecture") throw new Error("expected architecture")
    const labels = r.doc.nodes.map((n) => n.label)
    expect(labels).toEqual(["Browser", "Cdn", "App", "Parser", "Presets"])
    expect(r.doc.nodes[0].role).toBe("external")
    expect(r.doc.nodes[0].sublabel).toBe("reader")
    expect(r.doc.nodes[2].role).toBe("focal")
    expect(r.doc.edges).toHaveLength(4)
    expect(r.doc.edges[2]).toMatchObject({ label: "PARSE", kind: "flow" })
    expect(r.doc.edges[3].kind).toBe("return")
  })

  test("architecture picks a focal node when none is marked", () => {
    const r = parsePlainWords("frontend -> api -> db; api -> cache", "architecture")
    if (!r.ok || r.doc.type !== "architecture") throw new Error("expected architecture")
    const api = r.doc.nodes.find((n) => n.label === "Api")
    expect(api?.role).toBe("focal")
  })

  test("sequence with return and accent ops", () => {
    const r = parsePlainWords("seq: user -> app: click; app -> api: fetch; api => app: data; api --> user: toast", "timeline")
    if (!r.ok || r.doc.type !== "sequence") throw new Error("expected sequence")
    expect(r.doc.actors.map((a) => a.label)).toEqual(["User", "App", "Api"])
    expect(r.doc.messages.map((m) => m.kind)).toEqual(["call", "call", "accent", "return"])
    expect(r.doc.messages[1].label).toBe("fetch")
  })

  test("flowchart with decisions and no-branches", () => {
    const r = parsePlainWords("flow: new idea -> sketch it -> worth sharing? no: keep it private -> publish", "timeline")
    if (!r.ok || r.doc.type !== "flowchart") throw new Error("expected flowchart")
    expect(r.doc.steps.map((s) => s.kind)).toEqual(["start", "step", "decision", "end"])
    expect(r.doc.steps[2].no).toBe("Keep it private")
  })

  test("quadrant words map onto both axes", () => {
    const r = parsePlainWords(
      "quadrant: ship demo! [high impact, low effort]; rewrite [low impact, high effort]",
      "timeline",
    )
    if (!r.ok || r.doc.type !== "quadrant") throw new Error("expected quadrant")
    const [a, b] = r.doc.items
    expect(a.focal).toBe(true)
    expect(a.y).toBeGreaterThan(60)
    expect(a.x).toBeLessThan(40)
    expect(b.y).toBeLessThan(40)
    expect(b.x).toBeGreaterThan(60)
  })

  test("quadrant numeric coordinates", () => {
    const r = parsePlainWords("quadrant: thing @ 10,90", "timeline")
    if (!r.ok || r.doc.type !== "quadrant") throw new Error("expected quadrant")
    expect(r.doc.items[0]).toMatchObject({ x: 10, y: 90 })
  })

  test("org paths merge shared prefixes", () => {
    const r = parsePlainWords("org: studio > design > type, color; studio > build > parser", "timeline")
    if (!r.ok || r.doc.type !== "org") throw new Error("expected org")
    expect(r.doc.rows.map((row) => `${row.depth}:${row.label}`)).toEqual([
      "0:Studio",
      "1:Design",
      "2:Type",
      "2:Color",
      "1:Build",
      "2:Parser",
    ])
  })

  test("steps with sublabels", () => {
    const r = parsePlainWords("steps: describe (plain words), parse, download (svg + html)", "timeline")
    if (!r.ok || r.doc.type !== "steps") throw new Error("expected steps")
    expect(r.doc.items).toHaveLength(3)
    expect(r.doc.items[0]).toMatchObject({ label: "Describe", sublabel: "plain words" })
  })

  test("empty input and garbage fail gracefully", () => {
    expect(parsePlainWords("", "timeline").ok).toBe(false)
    expect(parsePlainWords("seq: nothing here", "timeline").ok).toBe(false)
    expect(parsePlainWords("flow: only one", "timeline").ok).toBe(false)
  })
})
