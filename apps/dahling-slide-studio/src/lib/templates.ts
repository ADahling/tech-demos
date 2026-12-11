import { createSlide } from "@/lib/slides"
import { themeById } from "@/lib/themes"
import type { Aspect, Deck, Layout, Slide } from "@/lib/types"
import { uid } from "@/lib/types"

type Seed = Partial<Slide> & { layout: Layout }

function slides(seeds: Seed[]): Slide[] {
  return seeds.map((seed) => createSlide(seed.layout, seed))
}

function deck(name: string, themeId: string, aspect: Aspect, seeds: Seed[]): Deck {
  return {
    name,
    themeId,
    accent: "",
    aspect,
    slides: slides(seeds),
  }
}

/** Accent is filled from the theme when the deck is applied. */
export type Template = {
  id: string
  name: string
  blurb: string
  aspect: Aspect
  deck: Deck
}

const pitch = deck("Dahling Digital — Website & AI Packages", "dahling", "16:9", [
  {
    layout: "title",
    kicker: "Dahling Digital · sample pitch",
    title: "Website & AI packages",
    subtitle: "For founders done with a pretty site that never books.",
    body: "Websites and AI consulting. Edit every line — this copy is a starting point.",
  },
  {
    layout: "list",
    kicker: "The quiet leaks",
    title: "Pretty is not the same as booked.",
    items: [
      { id: "p2a", title: "Slow on a phone", detail: "They leave before the offer." },
      { id: "p2b", title: "Copy that could be anyone", detail: "If it doesn't sound like you, it doesn't sell." },
      { id: "p2c", title: "No real next step", detail: "A contact form is not an offer." },
      { id: "p2d", title: "Nothing after the visit", detail: "The tab closes and the conversation ends." },
    ],
  },
  {
    layout: "comparison",
    kicker: "The difference",
    title: "A template is not a studio.",
    leftKicker: "Template mill",
    leftTitle: "Fast and forgettable",
    leftBody: "Swapped colors, stock lines, and a form that goes nowhere.",
    rightKicker: "Dahling Digital",
    rightTitle: "A site with a job",
    rightBody: "Your voice, a clear offer, and a path from stranger to booked call.",
  },
  {
    layout: "stat",
    kicker: "A sample promise — change the number",
    title: "Then it's yours.",
    stat: "14",
    statLabel: "days from kickoff to a live link you can send a client.",
  },
  {
    layout: "list",
    kicker: "Three ways in",
    title: "Pick the size of the work.",
    items: [
      { id: "p5a", title: "Launch", detail: "A focused one-page site. Offer, proof, and a way to book." },
      { id: "p5b", title: "Signature", detail: "The full brand site. Pages, photo direction, and the words." },
      { id: "p5c", title: "Studio + AI", detail: "The site, plus an assistant trained on how you talk to clients." },
    ],
  },
  {
    layout: "image-text",
    kicker: "What you walk away with",
    title: "A site you can explain without us in the room.",
    body: "Homepage, offer, about, and a booking path. Written in your voice. Drop a photo of the real work over this panel.",
  },
  {
    layout: "quote",
    kicker: "Sample voice — not a real testimonial",
    quote: "I stopped apologizing for the website. I just send the link.",
    attribution: "Sample client, composite",
  },
  {
    layout: "title",
    kicker: "Next",
    title: "Let's build the site that books.",
    subtitle: "Bring the offer you already have. We'll make the page that says it.",
    body: "Dahling Digital · websites & AI consulting",
  },
])

const caseStudy = deck("Atelier Lumen — case study", "vintage-editorial", "16:9", [
  {
    layout: "title",
    kicker: "Case study · sample",
    title: "Atelier Lumen",
    subtitle: "A ceramics studio with serious work and a website that whispered.",
  },
  {
    layout: "comparison",
    kicker: "Before / after",
    title: "The work was loud. The site was not.",
    leftKicker: "Before",
    leftTitle: "A gallery with no offer",
    leftBody: "Beautiful pots, a paragraph about 'passion', and an email address in the footer.",
    rightKicker: "After",
    rightTitle: "A studio you can commission",
    rightBody: "The pieces, the waitlist, and a page that tells you how a commission actually starts.",
  },
  {
    layout: "stat",
    kicker: "Sample figure — replace with a real one",
    title: "Inquiries, first month.",
    stat: "3.2×",
    statLabel: "more people asking how to commission a piece.",
  },
  {
    layout: "list",
    kicker: "What changed",
    title: "Four decisions, not a redesign for its own sake.",
    items: [
      { id: "c4a", title: "One offer", detail: "Commissions open. Classes do not compete with them on the homepage." },
      { id: "c4b", title: "Proof up high", detail: "Three finished pieces, named, with the kind of room they live in." },
      { id: "c4c", title: "A human next step", detail: "Tell us about the room. Not a 14-field form." },
      { id: "c4d", title: "Words from the studio", detail: "No 'bespoke solutions'. The way Lumen already talks." },
    ],
  },
  {
    layout: "quote",
    kicker: "Sample voice",
    quote: "People finally show up already knowing what they want to commission.",
    attribution: "Studio lead, Atelier Lumen (fictional)",
  },
  {
    layout: "title",
    kicker: "The standard",
    title: "The site should look like the work.",
    subtitle: "If the object is careful, the page does not get to be generic.",
  },
])

const daily = deck("Dahling Digital Daily · Ep. 42", "dark-botanical", "16:9", [
  {
    layout: "title",
    kicker: "Dahling Digital Daily",
    title: "Price the website without flinching.",
    subtitle: "Episode 42 · an outline you can film at the desk. The Frenchie may cameo.",
  },
  {
    layout: "quote",
    kicker: "Cold open",
    quote: "If you apologize for the number before you say it, you already lost the call.",
    attribution: "Say this in the first five seconds",
  },
  {
    layout: "list",
    kicker: "The three beats",
    title: "What the episode actually teaches.",
    items: [
      { id: "d3a", title: "Name the job", detail: "A price is for an outcome, not for hours at a laptop." },
      { id: "d3b", title: "Say it once", detail: "Then stop talking. Let them respond." },
      { id: "d3c", title: "Have a smaller door", detail: "If it's a no, offer the working session, not a discount on the same scope." },
    ],
  },
  {
    layout: "stat",
    kicker: "On-screen graphic",
    title: "Hold this card while you talk.",
    stat: "1",
    statLabel: "sentence for the price. Not a paragraph.",
  },
  {
    layout: "image-text",
    kicker: "B-roll",
    title: "Show the page, not the slideshow.",
    body: "Cut to a site you shipped. Point at the offer, the proof, and the button. Drop a still in here before you export the PNGs for the community post.",
  },
  {
    layout: "list",
    kicker: "Close",
    title: "End the episode on a next step.",
    items: [
      { id: "d6a", title: "Comment the word PRICE", detail: "You'll send the one-page rate card." },
      { id: "d6b", title: "Subscribe", detail: "Dahling Digital Daily, on YouTube." },
      { id: "d6c", title: "One line in the description", detail: "What a website package includes, in plain words." },
    ],
  },
  {
    layout: "title",
    kicker: "End card",
    title: "Dahling Digital Daily.",
    subtitle: "Websites, AI, and the unglamorous part where you say the number.",
  },
])

const portrait = deck("5 signs your website is costing you clients", "dahling", "4:5", [
  {
    layout: "title",
    kicker: "Save this",
    title: "5 signs your website is costing you clients.",
    subtitle: "A carousel for the grid. Edit the lines, export the PNGs.",
  },
  {
    layout: "stat",
    kicker: "01",
    stat: "01",
    statLabel: "The headline could belong to any other studio.",
    title: "If they can't tell it's you, they won't stay.",
  },
  {
    layout: "stat",
    kicker: "02",
    stat: "02",
    statLabel: "There is no offer. Just a menu of everything you do.",
    title: "Confusion does not convert.",
  },
  {
    layout: "stat",
    kicker: "03",
    stat: "03",
    statLabel: "It loads like it's thinking about it.",
    title: "Slow is a closed door.",
  },
  {
    layout: "stat",
    kicker: "04",
    stat: "04",
    statLabel: "The proof is buried under a stock photograph of a laptop.",
    title: "Show the work.",
  },
  {
    layout: "stat",
    kicker: "05",
    stat: "05",
    statLabel: "The only next step is 'contact us'.",
    title: "Tell them what happens if they say yes.",
  },
  {
    layout: "title",
    kicker: "The fix",
    title: "One offer. Real proof. A way to book.",
    subtitle: "Dahling Digital · websites & AI",
  },
])

const square = deck("Send this before kickoff", "paper-ink", "1:1", [
  {
    layout: "title",
    kicker: "For new clients",
    title: "Send this before kickoff.",
    subtitle: "Six squares. Paste them into the chat so the call starts ahead.",
  },
  {
    layout: "list",
    kicker: "01",
    title: "The offer, in one sentence.",
    items: [{ id: "s2", title: "Who it's for, and what they leave with.", detail: "If it needs a comma splice, it isn't ready." }],
  },
  {
    layout: "list",
    kicker: "02",
    title: "Three photos of the real work.",
    items: [{ id: "s3", title: "Not a moodboard.", detail: "The thing a buyer can recognize." }],
  },
  {
    layout: "quote",
    kicker: "03",
    quote: "Write the sentence you already say on a sales call. That is the homepage.",
    attribution: "Bring it to kickoff",
  },
  {
    layout: "comparison",
    kicker: "04",
    title: "Pick one door.",
    leftKicker: "Skip",
    leftTitle: "Every service, equal size",
    leftBody: "A visitor should not have to design the offer for you.",
    rightKicker: "Send",
    rightTitle: "The one you want more of",
    rightBody: "The page sells that. The rest can live underneath.",
  },
  {
    layout: "title",
    kicker: "05",
    title: "A link that books.",
    subtitle: "If the next step is an email into the void, the carousel was decoration.",
  },
])

export const TEMPLATES: readonly Template[] = [
  {
    id: "pitch",
    name: "Client pitch",
    blurb: "Website & AI packages",
    aspect: "16:9",
    deck: pitch,
  },
  {
    id: "case-study",
    name: "Case study",
    blurb: "Atelier Lumen, a sample",
    aspect: "16:9",
    deck: caseStudy,
  },
  {
    id: "daily",
    name: "Daily episode",
    blurb: "Dahling Digital Daily outline",
    aspect: "16:9",
    deck: daily,
  },
  {
    id: "carousel-portrait",
    name: "Carousel · 4:5",
    blurb: "Portrait posts for Instagram",
    aspect: "4:5",
    deck: portrait,
  },
  {
    id: "carousel-square",
    name: "Carousel · 1:1",
    blurb: "Square posts for the grid",
    aspect: "1:1",
    deck: square,
  },
]

export function templateById(id: string): Template {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0]
}

/** Fresh ids so a reset doesn't share identity with a deck already on stage. */
export function instantiateTemplate(id: string): Deck {
  const source = templateById(id).deck
  return {
    name: source.name,
    themeId: source.themeId,
    accent: themeById(source.themeId).accent,
    aspect: source.aspect,
    slides: source.slides.map((slide) =>
      createSlide(slide.layout, {
        kicker: slide.kicker,
        title: slide.title,
        subtitle: slide.subtitle,
        body: slide.body,
        stat: slide.stat,
        statLabel: slide.statLabel,
        quote: slide.quote,
        attribution: slide.attribution,
        items: slide.items.map((item) => ({ id: uid(), title: item.title, detail: item.detail })),
        leftKicker: slide.leftKicker,
        leftTitle: slide.leftTitle,
        leftBody: slide.leftBody,
        rightKicker: slide.rightKicker,
        rightTitle: slide.rightTitle,
        rightBody: slide.rightBody,
        image: slide.image,
        imageAlt: slide.imageAlt,
      }),
    ),
  }
}
