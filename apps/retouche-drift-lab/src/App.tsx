import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"

const stats = [
  { label: "Monthly recurring revenue", value: "$48,200", delta: "+12.4%" },
  { label: "Active clients", value: "37", delta: "+3" },
  { label: "Open proposals", value: "9", delta: "−2" },
  { label: "NPS", value: "71", delta: "+5" },
]

const activity = [
  { client: "Maison Verre", item: "Brand refresh — round 2 shipped", when: "2h ago" },
  { client: "Fieldnote", item: "Checkout flow handed to engineering", when: "5h ago" },
  { client: "Oro & Co.", item: "Quarterly retainer renewed", when: "1d ago" },
  { client: "Lumen Labs", item: "Design-system audit kicked off", when: "2d ago" },
]

const clients = [
  { name: "Maison Verre", initials: "MV", tier: "Retainer" },
  { name: "Fieldnote", initials: "FN", tier: "Project" },
  { name: "Oro & Co.", initials: "OC", tier: "Retainer" },
  { name: "Lumen Labs", initials: "LL", tier: "Audit" },
]

export default function App() {
  const [fixApplied, setFixApplied] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-lg font-semibold tracking-tight">
              Dahling Digital
            </span>
            <span className="text-sm text-muted-foreground">Studio dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <label
              htmlFor="fix-toggle"
              className="text-sm text-muted-foreground select-none"
            >
              Apply fix (price → CardTitle size variant)
            </label>
            <Switch
              id="fix-toggle"
              checked={fixApplied}
              onCheckedChange={setFixApplied}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-8">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Card key={stat.label} size="sm">
              <CardHeader>
                <CardDescription>{stat.label}</CardDescription>
                {i === 0 ? (
                  // Planted drift #1: odd size + weight bolted onto CardTitle
                  // at the call site (component says text-base font-medium).
                  <CardTitle className="text-[19px] font-light">
                    {stat.value}
                  </CardTitle>
                ) : (
                  <CardTitle>{stat.value}</CardTitle>
                )}
                <CardAction>
                  <Badge variant="secondary">{stat.delta}</Badge>
                </CardAction>
              </CardHeader>
            </Card>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue</CardTitle>
                <CardDescription>Last 30 days across all retainers</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Planted corner drift #1: the white chart surface reuses
                    the frame's rounded-xl (14px) while sitting 8px inside
                    its curve — the inner radius should be outer minus gap
                    (~6px), so the curves don't nest. */}
                <div className="rounded-xl bg-muted p-2">
                  <div className="flex h-40 items-end gap-2 rounded-xl bg-background p-4">
                    {[32, 48, 40, 64, 56, 80, 72, 96, 88, 112, 96, 128].map(
                      (h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-sm bg-primary/70"
                          style={{ height: `${h}px` }}
                        />
                      )
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity</CardTitle>
                <CardDescription>What the studio shipped lately</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                {activity.map((entry, i) => (
                  <div key={entry.item}>
                    {i > 0 && <Separator className="my-2" />}
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">{entry.client}</p>
                        <p className="text-sm text-muted-foreground">
                          {entry.item}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {entry.when}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Studio plan</CardTitle>
                {/* Planted drift #4: a description dressed up as a title —
                    weight and color overridden at the call site. */}
                <CardDescription className="font-semibold text-foreground">
                  Everything a one-brand team needs
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-baseline gap-1">
                  {fixApplied ? (
                    // Fixed: the display size is a real CardTitle variant,
                    // so Retouche has nothing to pin here.
                    <CardTitle size="display">$2,400</CardTitle>
                  ) : (
                    // Planted drift #5 (the fixable one): display sizing
                    // bolted onto CardTitle at the call site.
                    <CardTitle className="text-4xl leading-none tracking-tight">
                      $2,400
                    </CardTitle>
                  )}
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <li>Unlimited design requests</li>
                  <li>Two active tracks</li>
                  <li>Weekly strategy call</li>
                  <li>Design-system stewardship</li>
                </ul>
                {/* Planted corner drift #2: the banner note copies its
                    tinted wrapper's rounded-lg (10px) while inset 6px into
                    its curve — it should be ~4px (outer minus gap). */}
                <div className="rounded-lg bg-primary/5 p-1.5">
                  <div className="rounded-lg bg-background p-3 text-xs text-muted-foreground">
                    Two seats left for Q1. Retainers renew quarterly.
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                {/* Planted drift #2: odd tracking, transform, and size on the
                    design-system Button at the call site. */}
                <Button className="w-full text-[13px] tracking-[0.18em] uppercase">
                  Start a retainer
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Clients</CardTitle>
                <CardDescription>Active this quarter</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {clients.map((client, i) => (
                  <div
                    key={client.name}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-md bg-muted text-xs font-medium">
                        {client.initials}
                      </span>
                      <span className="text-sm font-medium">{client.name}</span>
                    </div>
                    {i === 2 ? (
                      // Planted drift #3: a text color from nowhere on the
                      // design-system Badge at the call site.
                      <Badge variant="outline" className="text-[#b45f06]">
                        {client.tier}
                      </Badge>
                    ) : (
                      <Badge variant="outline">{client.tier}</Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}
