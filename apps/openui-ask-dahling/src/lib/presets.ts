// Canned OpenUI Lang responses, hand-written against the component library
// shipped in @openuidev/react-ui (openuiLibrary). Every program is validated
// against the installed library's JSON schema by scripts/validate-presets.ts.

export interface Preset {
  id: string
  /** Prompt shown on the card and placed in the transcript. */
  prompt: string
  /** Short label for chips / fallback buttons. */
  label: string
  /** lucide-react icon name used on the hero card. */
  icon: string
  /** One-liner under the card title. */
  blurb: string
  /** Extra phrases that should route to this preset. */
  aliases: string[]
  lang: string
}

const quoteForm = `root = Stack([intro, quoteCard, totalCard, nextSteps])
intro = TextContent("A client-ready quote builder for **Dahling Digital** website projects. Pick a package, toggle add-ons — the estimate recalculates the moment you click.")
quoteCard = Card([qHeader, quoteForm])
qHeader = CardHeader("New Website Project Quote", "Dahling Digital — client intake")
quoteForm = Form("quote", qButtons, [fClient, fEmail, fPackage, fAddons, fTimeline, fNotes])
fClient = FormControl("Client / business name", clientInput)
clientInput = Input("client", "e.g. Juniper & Fig Boutique", "text", { required: true, minLength: 2 })
fEmail = FormControl("Client email", emailInput)
emailInput = Input("email", "client@example.com", "email", { required: true, email: true })
fPackage = FormControl("Package", pkgRadio, "Every package includes responsive design, basic SEO setup and launch support")
pkgRadio = RadioGroup("package", [pkgStarter, pkgSignature, pkgFlagship], "signature", null, $pkg)
pkgStarter = RadioItem("Starter — $1,800", "One polished page. Perfect for launches and landing pages.", "starter")
pkgSignature = RadioItem("Signature — $3,400", "Five pages, CMS, blog and contact forms. The crowd favorite.", "signature")
pkgFlagship = RadioItem("Flagship — $6,800", "Ten pages, e-commerce, booking and custom animations.", "flagship")
fAddons = FormControl("Add-ons", addonChecks, "Toggle anything the client mentioned on the call")
addonChecks = CheckBoxGroup("addons", [adCopy, adSeo, adBrand, adCare], null, $addons)
adCopy = CheckBoxItem("Copywriting — $600", "Website copy for every page, in the client's voice", "copywriting")
adSeo = CheckBoxItem("SEO boost — $450", "Keyword research plus on-page optimization", "seo")
adBrand = CheckBoxItem("Mini brand kit — $950", "Logo refresh, palette and typography system", "brand")
adCare = CheckBoxItem("Care plan — $120/mo", "Hosting, updates and small edits, billed monthly", "care")
fTimeline = FormControl("Timeline", rushSwitch)
rushSwitch = SwitchGroup("timeline", [rushItem], "sunk", $rush)
rushItem = SwitchItem("Rush delivery (+25%)", "Jump the queue — two-week turnaround", "rush")
fNotes = FormControl("Project notes", notesArea)
notesArea = TextArea("notes", "Anything special about this project…", 3)
qButtons = Buttons([saveBtn, emailBtn])
saveBtn = Button("Save quote", @ToAssistant("Save this quote"), "primary")
emailBtn = Button("Draft client email", @ToAssistant("Draft the client email for this quote"), "secondary")
pkgPrice = $pkg == "starter" ? 1800 : $pkg == "flagship" ? 6800 : 3400
pkgLabel = $pkg == "starter" ? "Starter" : $pkg == "flagship" ? "Flagship" : "Signature"
addonsPrice = ($addons.copywriting ? 600 : 0) + ($addons.seo ? 450 : 0) + ($addons.brand ? 950 : 0)
carePrice = $addons.care ? 120 : 0
subtotal = pkgPrice + addonsPrice
rushFee = $rush.rush ? subtotal / 4 : 0
total = subtotal + rushFee
totalCard = Card([tHeader, totalList], "sunk")
tHeader = CardHeader("Live estimate", "Recalculates as you change the form")
totalList = EntityList(totalRows, "default", null, totalFooter)
totalRows = [rowPkg, rowAddons, rowRush, rowCare]
rowPkg = { left: "Package — " + pkgLabel, right: "$" + pkgPrice, rightVariant: "number" }
rowAddons = { left: "Add-ons", right: "$" + addonsPrice, rightVariant: "number" }
rowRush = { left: "Rush delivery (+25%)", right: "$" + rushFee, rightVariant: "number" }
rowCare = { left: "Care plan, billed monthly", right: "$" + carePrice + "/mo", rightVariant: "number" }
totalFooter = { left: "One-time total", right: "$" + total, rightVariant: "number" }
nextSteps = Callout("info", "Pro tip, dahling", "Hit 'Draft client email' and I'll write the follow-up that goes with this quote.")`

const frenchieWeek = `root = Stack([intro, castBlock, weekHeader, weekGrid, timingCard, shotCard, hashCard])
intro = TextContent("A full week of content for the **three little loaves** — one batch-filming session on Sunday covers all seven posts.")
castBlock = SnippetCardBlock([castStella, castWaffles, castBijou])
castStella = SnippetCardItem("stella", stellaLhs, stellaRhs)
stellaLhs = IconText(stellaIcon, "soft", "m", "Stella", "The diva — outfit posts, close-ups", false, "horizontal")
stellaIcon = Icon("crown", "animals")
stellaRhs = BoldText("text", "Mon · Thu")
castWaffles = SnippetCardItem("waffles", wafflesLhs, wafflesRhs)
wafflesLhs = IconText(wafflesIcon, "soft", "m", "Waffles", "The clown — zoomies, fails, snoring", false, "horizontal")
wafflesIcon = Icon("party-popper", "animals")
wafflesRhs = BoldText("text", "Tue · Sat")
castBijou = SnippetCardItem("bijou", bijouLhs, bijouRhs)
bijouLhs = IconText(bijouIcon, "soft", "m", "Bijou", "The baby — melts hearts on command", false, "horizontal")
bijouIcon = Icon("heart", "animals")
bijouRhs = BoldText("text", "Wed · Fri")
weekHeader = InlineHeader("The week, dahling", "Tap through — each card is one post, hook included")
weekGrid = Stack([dayMon, dayTue, dayWed, dayThu, dayFri, daySat, daySun], "row", "m", "stretch", "start", true)
dayMon = Card([monHead, monText, monTags], "sunk")
monHead = CardHeader("Monday", "Reel · trending audio")
monText = TextContent("Morning zoomies, slow-mo, all three down the hallway. Hook: *'POV: 7am at the Dahling house.'*", "small")
monTags = TagBlock(["Reel", "Stella", "Trending audio"], "sm")
dayTue = Card([tueHead, tueText, tueTags], "sunk")
tueHead = CardHeader("Tuesday", "Photo carousel")
tueText = TextContent("Waffles vs. the new harness: a 4-slide saga. Last slide is the defeated flop.", "small")
tueTags = TagBlock(["Carousel", "Waffles", "Comedy"], "sm")
dayWed = Card([wedHead, wedText, wedTags], "sunk")
wedHead = CardHeader("Wednesday", "Reel · voiceover")
wedText = TextContent("Bijou's 'get ready with me' — bandana selection, dramatic mirror check.", "small")
wedTags = TagBlock(["Reel", "Bijou", "GRWM"], "sm")
dayThu = Card([thuHead, thuText, thuTags], "sunk")
thuHead = CardHeader("Thursday", "Static + poll")
thuText = TextContent("Stella in the cream turtleneck. Story poll: *'Too much? (wrong answers only)'*", "small")
thuTags = TagBlock(["Photo", "Stella", "Story poll"], "sm")
dayFri = Card([friHead, friText, friTags], "sunk")
friHead = CardHeader("Friday", "Reel · trend remix")
friText = TextContent("'Of course we…' trend, Frenchie edition. Of course we snore through meetings.", "small")
friTags = TagBlock(["Reel", "All three", "Trend"], "sm")
daySat = Card([satHead, satText, satTags], "sunk")
satHead = CardHeader("Saturday", "Carousel · BTS")
satText = TextContent("Behind the scenes of Sunday's shoot — treats, bribery, chaos. Caption: *'the talent is difficult.'*", "small")
satTags = TagBlock(["Carousel", "Waffles", "BTS"], "sm")
daySun = Card([sunHead, sunText, sunTags], "sunk")
sunHead = CardHeader("Sunday", "Quiet post + plan")
sunText = TextContent("Golden-hour nap pile photo. Low effort, high aww. Then batch-film next week.", "small")
sunTags = TagBlock(["Photo", "All three", "Golden hour"], "sm")
timingCard = Card([timingHead, timingChart, timingNote])
timingHead = CardHeader("When to post", "Average engagement by posting time, pet accounts")
timingChart = BarChart(timeLabels, [timeSeries], "grouped", null, "Engagement rate (%)")
timeLabels = ["6am", "9am", "12pm", "3pm", "6pm", "9pm"]
timeSeries = Series("Engagement", [3.1, 4.2, 5.8, 4.9, 7.4, 6.2])
timingNote = TextContent("6pm is your window — post when people are commuting home and weak to dog content.", "small")
shotCard = Card([shotHead, shotForm])
shotHead = CardHeader("Sunday shot list", "Check off as you film — this list remembers itself")
shotForm = Form("shotlist", shotBtns, [fcShots])
fcShots = FormControl("Shots to capture", shotChecks)
shotChecks = CheckBoxGroup("shots", [shot1, shot2, shot3, shot4, shot5, shot6])
shot1 = CheckBoxItem("Hallway zoomies, slow-mo", "Monday's reel", "zoomies")
shot2 = CheckBoxItem("Harness struggle + flop", "Tuesday's carousel", "harness")
shot3 = CheckBoxItem("Bijou bandana try-ons (x3)", "Wednesday's GRWM", "bandana")
shot4 = CheckBoxItem("Stella turtleneck portraits", "Thursday's static", "turtleneck")
shot5 = CheckBoxItem("Snoring close-up with audio", "Friday's trend remix", "snoring")
shot6 = CheckBoxItem("Nap pile at golden hour", "Sunday's quiet post", "nappile")
shotBtns = Buttons([shotDone])
shotDone = Button("Shot list done", @ToAssistant("Shot list done"), "primary")
hashCard = Card([hashHead, hashTags, hashNote], "sunk")
hashHead = CardHeader("This week's hashtag set")
hashTags = TagBlock(["#frenchbulldog", "#frenchiesofinstagram", "#squishyfacecrew", "#dogsofnyc", "#frenchielife", "#batpig", "#dailyfrenchie"], "md")
hashNote = TextContent("Use the copy button on this answer to grab everything as text.", "small")`

const youtubePlanner = `root = Stack([intro, epCard, tabs])
intro = TextContent("Episode plan for **Dahling Digital Daily** — outline, titles and the pre-publish ritual, all in one place.")
epCard = Card([epHead, epMeta])
epHead = CardHeader("Episode 47 — 'I rebuilt a client site with AI in one day'", "Target: Thursday, 9am")
epMeta = EntityList(epRows, "default", null, null)
epRows = [epR1, epR2, epR3, epR4]
epR1 = { left: "Format", right: "Screen share + talking head" }
epR2 = { left: "Target runtime", right: "11–13 min", rightVariant: "number" }
epR3 = { left: "Sponsor slot", right: "None (mid-roll ads on)" }
epR4 = { left: "CTA", right: "Free website-brief template" }
tabs = Tabs([tabOutline, tabTitles, tabChecklist])
tabOutline = TabItem("outline", "Outline", outlineContent)
outlineContent = [outlineSteps, pacingNote]
outlineSteps = Steps([st1, st2, st3, st4, st5, st6])
st1 = StepsItem("Cold open — the reveal (0:00–0:35)", "Show the finished site first. 'One day. No code. Here's exactly how.' Do not greet anyone before the hook.")
st2 = StepsItem("The client brief (0:35–2:00)", "Who the client is, what they asked for, the quoted price. Screenshot the brief, blur the private bits.")
st3 = StepsItem("Tool lineup (2:00–3:30)", "The three tools used and what each one covered. Quick cuts, logo overlays, no rambling.")
st4 = StepsItem("The build, condensed (3:30–8:30)", "Timelapse with voiceover. Slow down for the two moments things broke — failure keeps retention.")
st5 = StepsItem("What I'd charge and why (8:30–10:30)", "The money part — this is what the comments will be about. Show the quote builder on screen.")
st6 = StepsItem("CTA + end screen (10:30–12:00)", "Free brief template in description. Point at the next video, 20-second end screen.")
pacingNote = Callout("info", "Pacing rule", "A cut or visual change every 4–6 seconds through minute three. Retention is won early, dahling.")
tabTitles = TabItem("titles", "Title & thumbnail", titlesContent)
titlesContent = [titleTable, ctrCard, titleForm]
titleTable = Table([titleCol, styleCol, thumbCol])
titleCol = Col("Title option", titleOpts)
titleOpts = ["I rebuilt a client site with AI in ONE day", "AI built my client's website (I charged $3,400)", "Can AI replace my web design process? I tested it"]
styleCol = Col("Style", styleOpts)
styleOpts = ["Speed challenge", "Money reveal", "Experiment"]
thumbCol = Col("Thumbnail idea", thumbOpts)
thumbOpts = ["Split: before/after site, shocked face", "Invoice screenshot + AI logo, raised eyebrow", "Robot hand on mouse, skeptical look"]
ctrCard = Card([ctrHead, ctrChart], "sunk")
ctrHead = CardHeader("CTR by title style", "Your last 20 episodes")
ctrChart = BarChart(ctrLabels, [ctrSeries], "grouped", null, "CTR (%)")
ctrLabels = ["Money reveal", "Speed challenge", "Experiment", "Tutorial"]
ctrSeries = Series("Avg CTR", [7.8, 6.4, 5.9, 3.2])
titleForm = Form("titlepick", titleBtns, [fcTitle, fcCustom])
fcTitle = FormControl("Lock in a title", titleRadio, "Money-reveal titles are your historical winners")
titleRadio = RadioGroup("title", [tOpt1, tOpt2, tOpt3], "b")
tOpt1 = RadioItem("Speed challenge", "I rebuilt a client site with AI in ONE day", "a")
tOpt2 = RadioItem("Money reveal", "AI built my client's website (I charged $3,400)", "b")
tOpt3 = RadioItem("Experiment", "Can AI replace my web design process? I tested it", "c")
fcCustom = FormControl("Or write your own", customTitle)
customTitle = Input("custom", "Your title idea…", "text", { maxLength: 70 })
titleBtns = Buttons([lockBtn])
lockBtn = Button("Lock it in", @ToAssistant("Title locked"), "primary")
tabChecklist = TabItem("checklist", "Pre-publish", checklistContent)
checklistContent = [pubForm]
pubForm = Form("prepublish", pubBtns, [fcPub])
fcPub = FormControl("The ritual", pubChecks, "Ticks save on this device — close the tab, they'll still be here")
pubChecks = CheckBoxGroup("publish", [pub1, pub2, pub3, pub4, pub5, pub6])
pub1 = CheckBoxItem("Thumbnail exported at 1280×720", "Under 2MB, readable at phone size", "thumb")
pub2 = CheckBoxItem("Chapters added", "First chapter must be 0:00", "chapters")
pub3 = CheckBoxItem("Description + template link", "Brief template link in the first two lines", "description")
pub4 = CheckBoxItem("End screen + cards", "Point to episode 41 (the pricing one)", "endscreen")
pub5 = CheckBoxItem("Community post scheduled", "Poll: 'What should AI build next?'", "community")
pub6 = CheckBoxItem("Short clipped from minute 5", "The part where everything broke", "short")
pubBtns = Buttons([pubReady])
pubReady = Button("Ready to publish", @ToAssistant("Episode ready to publish"), "primary")`

const laptopCompare = `root = Stack([intro, cardsBlock, specCard, chartTabs, verdict])
intro = TextContent("Three serious contenders for **4K video editing**, compared the way that actually matters: export times, screens and what's left in your wallet.")
cardsBlock = CompositeCardBlock([lapMac, lapAsus, lapDell])
lapMac = CompositeCardItem("macbook", macHead, [macMetric, macTags], macFoot)
macHead = IconText(macIcon, "soft", "m", "MacBook Pro 14 (M4 Pro)", "The editor's default", true, "horizontal")
macIcon = Icon("laptop", "tech")
macMetric = MetricIndicatorInline("9.2 / 10", "Editing score", { direction: "up", value: 12 })
macTags = TagBlock(["24GB unified", "XDR display", "21h battery"], "sm")
macFoot = { price: BoldText("number", "$2,399"), button: macBtn }
macBtn = Button("See reviews", @OpenUrl("https://www.google.com/search?q=macbook+pro+14+m4+pro+video+editing+review"), "secondary")
lapAsus = CompositeCardItem("asus", asusHead, [asusMetric, asusTags], asusFoot)
asusHead = IconText(asusIcon, "soft", "m", "Asus ProArt P16", "The value monster", true, "horizontal")
asusIcon = Icon("laptop", "tech")
asusMetric = MetricIndicatorInline("8.8 / 10", "Editing score", { direction: "up", value: 8 })
asusTags = TagBlock(["RTX 4070", "4K OLED touch", "64GB option"], "sm")
asusFoot = { price: BoldText("number", "$1,899"), button: asusBtn }
asusBtn = Button("See reviews", @OpenUrl("https://www.google.com/search?q=asus+proart+p16+video+editing+review"), "secondary")
lapDell = CompositeCardItem("dell", dellHead, [dellMetric, dellTags], dellFoot)
dellHead = IconText(dellIcon, "soft", "m", "Dell XPS 16", "The beautiful all-rounder", true, "horizontal")
dellIcon = Icon("laptop", "tech")
dellMetric = MetricIndicatorInline("8.1 / 10", "Editing score", { direction: "down", value: 3 })
dellTags = TagBlock(["RTX 4070", "4K+ OLED", "Premium build"], "sm")
dellFoot = { price: BoldText("number", "$2,149"), button: dellBtn }
dellBtn = Button("See reviews", @OpenUrl("https://www.google.com/search?q=dell+xps+16+video+editing+review"), "secondary")
specCard = Card([specHead, specTable])
specHead = CardHeader("Spec sheet, side by side")
specTable = Table([specCol, macCol, asusCol, dellCol])
specCol = Col("Spec", specNames)
specNames = ["CPU", "GPU", "RAM (as tested)", "Display", "4K export (10-min timeline)", "Battery (video playback)", "Weight"]
macCol = Col("MacBook Pro 14", macSpecs)
macSpecs = ["M4 Pro 12-core", "16-core integrated", "24GB", "14.2in mini-LED 120Hz", "4m 10s", "21 hr", "3.4 lb"]
asusCol = Col("ProArt P16", asusSpecs)
asusSpecs = ["Ryzen AI 9 HX 370", "RTX 4070 8GB", "32GB", "16in 4K OLED touch", "3m 55s", "9 hr", "4.1 lb"]
dellCol = Col("XPS 16", dellSpecs)
dellSpecs = ["Core Ultra 9 185H", "RTX 4070 8GB", "32GB", "16.3in 4K+ OLED", "4m 40s", "8 hr", "4.8 lb"]
chartTabs = Tabs([tabRadar, tabPrice])
tabRadar = TabItem("radar", "Strengths", radarContent)
radarContent = [strengthRadar]
strengthRadar = RadarChart(radarLabels, [macSeries, asusSeries, dellSeries])
radarLabels = ["Export speed", "Display", "Battery", "Portability", "Ports", "Value"]
macSeries = Series("MacBook Pro 14", [8.5, 9.5, 10, 9, 6, 6.5])
asusSeries = Series("ProArt P16", [9, 9, 5.5, 7, 8.5, 9.5])
dellSeries = Series("XPS 16", [7.5, 9, 5, 6, 7, 7])
tabPrice = TabItem("price", "Price", priceContent)
priceContent = [priceChart]
priceChart = BarChart(priceLabels, [priceSeries], "grouped", null, "USD")
priceLabels = ["MacBook Pro 14", "ProArt P16", "XPS 16"]
priceSeries = Series("Price as configured", [2399, 1899, 2149])
verdict = Callout("success", "My pick for you, dahling", "The ProArt P16. It exports faster than the MacBook, the OLED is gorgeous for color work, and the $500 you keep buys a very nice microphone for Dahling Digital Daily. Buy the MacBook only if you live in Final Cut.")`

const invoiceTracker = `root = Stack([intro, kpiBlock, nudge, chartRow, tableCard])
intro = TextContent("Every invoice for **November**, dahling — totaled, color-coded, and quietly judging your late payers.")
invoices = [inv1, inv2, inv3, inv4, inv5, inv6, inv7, inv8]
inv1 = { client: "Juniper & Fig Boutique", project: "Website redesign", amount: 3400, due: "Nov 04", status: "paid" }
inv2 = { client: "Harbor Dental Group", project: "Site + booking system", amount: 6800, due: "Nov 07", status: "paid" }
inv3 = { client: "The Gilded Spoon", project: "Menu microsite", amount: 1800, due: "Nov 10", status: "paid" }
inv4 = { client: "Maple & Main Realty", project: "Landing page + CRM", amount: 2250, due: "Nov 12", status: "overdue" }
inv5 = { client: "Luxe Lash Studio", project: "Brand kit + site", amount: 4350, due: "Nov 15", status: "sent" }
inv6 = { client: "Pinnacle Fitness", project: "Care plan (Q4)", amount: 360, due: "Nov 18", status: "paid" }
inv7 = { client: "Verde Landscaping", project: "SEO boost package", amount: 450, due: "Nov 21", status: "overdue" }
inv8 = { client: "Atlas Legal Partners", project: "Website + copywriting", amount: 4000, due: "Nov 28", status: "sent" }
paidRows = @Filter(invoices, "status", "==", "paid")
dueRows = @Filter(invoices, "status", "!=", "paid")
overdueRows = @Filter(invoices, "status", "==", "overdue")
kpiBlock = SnippetCardBlock([kpiBilled, kpiPaid, kpiOut])
kpiBilled = SnippetCardItem("billed", billedLhs, billedRhs)
billedLhs = IconText(billedIcon, "soft", "m", "Billed", "November", false, "horizontal")
billedIcon = Icon("receipt", "finance")
billedRhs = BoldText("number", "$" + @Sum(invoices.amount))
kpiPaid = SnippetCardItem("collected", paidLhs, paidRhs)
paidLhs = IconText(paidIcon, "success", "m", "Collected", @Count(paidRows) + " invoices in", false, "horizontal")
paidIcon = Icon("circle-check", "finance")
paidRhs = BoldText("number", "$" + @Sum(paidRows.amount))
kpiOut = SnippetCardItem("outstanding", outLhs, outRhs)
outLhs = IconText(outIcon, "warning", "m", "Outstanding", @Count(dueRows) + " open invoices", false, "horizontal")
outIcon = Icon("hourglass", "finance")
outRhs = BoldText("number", "$" + @Sum(dueRows.amount))
nudge = Callout("warning", "" + @Count(overdueRows) + " overdue, dahling", "Maple & Main and Verde Landscaping are past due. A charming-but-firm nudge email usually clears these within 48 hours.")
chartRow = Stack([trendCard, pieCard], "row", "m", "stretch", "start", true)
trendCard = Card([trendHead, trendChart])
trendHead = CardHeader("Billed vs collected", "Last four months")
trendChart = BarChart(trendLabels, [billedSeries, collectedSeries], "grouped", null, "USD")
trendLabels = ["Aug", "Sep", "Oct", "Nov"]
billedSeries = Series("Billed", [14200, 18900, 16400, 23410])
collectedSeries = Series("Collected", [13100, 17800, 15900, 12360])
pieCard = Card([pieHead, statusPie])
pieHead = CardHeader("November by status")
statusPie = PieChart(statusLabels, statusCounts, "donut")
statusLabels = ["Paid", "Sent", "Overdue"]
statusCounts = [@Count(paidRows), @Count(@Filter(invoices, "status", "==", "sent")), @Count(overdueRows)]
tableCard = Card([tblHead, sortRow, invTable])
tblHead = CardHeader("All invoices", "Pick a column to re-sort the table live")
sortRow = Stack([sortLabel, sortSel], "row", "s", "center")
sortLabel = TextContent("Sort by", "small")
sortSel = Select("sortBy", sortOpts, "Due date", null, $sortBy, "small")
sortOpts = [soDue, soAmount, soClient, soStatus]
soDue = SelectItem("due", "Due date")
soAmount = SelectItem("amount", "Amount")
soClient = SelectItem("client", "Client")
soStatus = SelectItem("status", "Status")
sortKey = $sortBy == null ? "due" : $sortBy
sortDir = $sortBy == "amount" ? "desc" : "asc"
sorted = @Sort(invoices, sortKey, sortDir)
invTable = Table([cClient, cProject, cAmount, cDue, cStatus])
cClient = Col("Client", sorted.client)
cProject = Col("Project", sorted.project)
cAmount = Col("Amount ($)", sorted.amount, "number")
cDue = Col("Due", sorted.due)
cStatus = Col("Status", statusTags)
statusTags = @Each(sorted, "inv", Tag(inv.status, null, "sm", inv.status == "paid" ? "success" : inv.status == "overdue" ? "danger" : "warning"))`

const aspenPacking = `root = Stack([intro, tripCard, weatherCard, packCard, tipCallout])
intro = TextContent("Aspen in January, dahling — six nights, three Frenchies' worth of logistics, and exactly one chance to look fabulous at 9,000 feet.")
tripCard = Card([tripHead, tripList])
tripHead = CardHeader("The itinerary bones", "Jan 8 – Jan 14")
tripList = EntityList(tripRows, "default", null, null)
tripRows = [tripR1, tripR2, tripR3, tripR4]
tripR1 = { left: "Flight out", right: "Thu Jan 8 · 10:05am · DEN → ASE" }
tripR2 = { left: "Stay", right: "Limelight Aspen (dog-friendly, obviously)" }
tripR3 = { left: "Dinner reservation", right: "Sat Jan 10 · 7:30pm · Betula" }
tripR4 = { left: "Content day", right: "Sun Jan 11 · golden hour at Maroon Bells" }
weatherCard = Card([wHead, tempChart, wNote])
wHead = CardHeader("The forecast", "Daily highs and lows, °F")
tempChart = LineChart(dayLabels, [hiSeries, loSeries], "natural", null, "°F")
dayLabels = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"]
hiSeries = Series("High", [28, 31, 25, 22, 27, 30, 29])
loSeries = Series("Low", [9, 12, 6, 2, 8, 11, 10])
wNote = TextContent("Translation: it is **properly cold**. The good coat is not optional.", "small")
packCard = Card([pHead, packForm])
pHead = CardHeader("The packing list", "Ticks save on this device — pack over several evenings, guilt-free")
packForm = Form("aspenpacking", packBtns, [fcSlopes, fcApres, fcFrenchie, fcTech])
fcSlopes = FormControl("On the mountain", slopeChecks)
slopeChecks = CheckBoxGroup("slopes", [sl1, sl2, sl3, sl4, sl5])
sl1 = CheckBoxItem("Ski jacket + bibs", "The cream set, for the photos", "jacket")
sl2 = CheckBoxItem("Base layers ×3", "Merino, not cotton, you know this", "base")
sl3 = CheckBoxItem("Goggles + spare lens", "Low-light lens for snowy days", "goggles")
sl4 = CheckBoxItem("Mittens + liners", "Fingers are for après, not frostbite", "mittens")
sl5 = CheckBoxItem("Hand warmers ×8", "Two per pocket, every day", "warmers")
fcApres = FormControl("Après & dinners", apresChecks)
apresChecks = CheckBoxGroup("apres", [ap1, ap2, ap3, ap4])
ap1 = CheckBoxItem("The big cashmere coat", "Betula dinner. Non-negotiable.", "coat")
ap2 = CheckBoxItem("Snow boots that grip", "Cobblestones + ice + wine = physics", "boots")
ap3 = CheckBoxItem("Two dinner outfits", "One bold, one backup-bold", "outfits")
ap4 = CheckBoxItem("Moisturizer + SPF 50", "Altitude sun is sneaky", "spf")
fcFrenchie = FormControl("The Frenchie travel kit", frenchieChecks)
frenchieChecks = CheckBoxGroup("frenchies", [fr1, fr2, fr3, fr4, fr5])
fr1 = CheckBoxItem("Sweaters ×3 dogs ×2 days", "Six sweaters. Yes, six.", "sweaters")
fr2 = CheckBoxItem("Paw balm + booties", "Salt on sidewalks is brutal", "booties")
fr3 = CheckBoxItem("Travel crate + blankets", "The airline-approved one", "crate")
fr4 = CheckBoxItem("Food portions ×7 days", "Pre-bagged, labeled by dog", "food")
fr5 = CheckBoxItem("Vet records PDF", "Hotel asks at check-in", "vetrecords")
fcTech = FormControl("Content & tech", techChecks)
techChecks = CheckBoxGroup("tech", [te1, te2, te3, te4])
te1 = CheckBoxItem("Camera + 2 batteries", "Cold kills batteries twice as fast", "camera")
te2 = CheckBoxItem("Mini tripod", "For the Maroon Bells shot", "tripod")
te3 = CheckBoxItem("Laptop + chargers", "One Dahling Digital Daily edit is due", "laptop")
te4 = CheckBoxItem("Lav mic", "Snowy vlog audio is terrible without it", "mic")
packBtns = Buttons([packedBtn])
packedBtn = Button("All packed!", @ToAssistant("All packed!"), "primary")
tipCallout = Callout("info", "One suitcase trick", "Pack each dinner outfit in its own packing cube with its jewelry. Future-you at the hotel will be so grateful.")`

export const PRESETS: Preset[] = [
  {
    id: 'client-quote',
    prompt: 'Quote form for a new website client',
    label: 'Client quote form',
    icon: 'FileText',
    blurb: 'Working form — packages, add-ons, live total',
    aliases: ['quote', 'pricing', 'proposal', 'estimate'],
    lang: quoteForm,
  },
  {
    id: 'frenchie-week',
    prompt: "Plan this week's Frenchie Instagram content",
    label: 'Frenchie IG week',
    icon: 'Dog',
    blurb: 'Seven posts, a shot list and posting times',
    aliases: ['frenchie', 'instagram', 'dog content', 'ig content'],
    lang: frenchieWeek,
  },
  {
    id: 'youtube-episode',
    prompt: 'YouTube episode planner for Dahling Digital Daily',
    label: 'YouTube episode plan',
    icon: 'Clapperboard',
    blurb: 'Outline, titles, CTR data, pre-publish ritual',
    aliases: ['youtube', 'episode', 'video plan', 'dahling digital daily'],
    lang: youtubePlanner,
  },
  {
    id: 'laptop-compare',
    prompt: 'Compare 3 laptops for video editing',
    label: 'Laptop comparison',
    icon: 'Laptop',
    blurb: 'Specs table, radar chart, a verdict with teeth',
    aliases: ['laptop', 'macbook', 'computer', 'video editing'],
    lang: laptopCompare,
  },
  {
    id: 'invoice-tracker',
    prompt: 'Monthly client invoice tracker',
    label: 'Invoice tracker',
    icon: 'Receipt',
    blurb: 'Sortable table, paid/unpaid donut, live totals',
    aliases: ['invoice', 'invoices', 'billing', 'payments'],
    lang: invoiceTracker,
  },
  {
    id: 'aspen-packing',
    prompt: 'Trip packing checklist for Aspen',
    label: 'Aspen packing list',
    icon: 'Snowflake',
    blurb: 'Weather chart + checklists that remember',
    aliases: ['packing', 'aspen', 'trip', 'travel checklist'],
    lang: aspenPacking,
  },
]

// --- Follow-up responses triggered by buttons inside preset answers ---

const clientEmail = `root = Stack([intro, emailCard, sendTip])
intro = TextContent("Here's the follow-up email to send with that quote — warm, clear, and it closes.")
emailCard = Card([emailHead, emailBody])
emailHead = CardHeader("Draft: your website proposal", "Edit the bracketed bits, then send")
emailBody = MarkDownRenderer(emailText)
emailText = "Hi [Name],\\n\\nIt was so lovely talking through your project today — I've been thinking about your [homepage / booking flow / brand] ever since.\\n\\nAttached is your proposal. The short version:\\n\\n- **Package:** [Signature — $3,400]\\n- **Add-ons:** [Copywriting, SEO boost]\\n- **Timeline:** [4 weeks from kickoff]\\n\\nTwo things I'd flag: the price holds for 14 days, and my next open start date is [date] — after that it's early [month].\\n\\nIf it all looks right, just reply 'let's go' and I'll send the agreement and invoice for the deposit.\\n\\nTalk soon,\\nAlicia\\nDahling Digital"
sendTip = Callout("success", "Why this works", "It recaps the money in bullets, creates honest urgency with the start date, and ends with a two-word call to action. Copy it with the toolbar above.")`

const quoteSaved = `root = Stack([savedNote, nextList])
savedNote = Callout("success", "Quote saved, dahling", "Your selections are stored on this device — reopen this chat and the form will remember them.")
nextList = ListBlock([nx1, nx2, nx3], "number")
nx1 = ListItem("Draft the client email", "Click 'Draft client email' on the quote and I'll write it")
nx2 = ListItem("Set a follow-up reminder", "Day 3 if they go quiet — charming persistence wins")
nx3 = ListItem("Prep the contract", "Match the package and add-ons you just picked")`

const shotListDone = `root = Stack([doneNote, reminderCard])
doneNote = Callout("success", "That's a wrap on filming", "Six shots in the can. The talent may now be released to their napping duties.")
reminderCard = Card([remHead, remList], "sunk")
remHead = CardHeader("Before you close the camera app")
remList = ListBlock([rem1, rem2, rem3], "number")
rem1 = ListItem("Back up the footage tonight", "Phone storage is not a backup, dahling")
rem2 = ListItem("Pick Monday's trending audio now", "Trends move fast — save three candidates")
rem3 = ListItem("Batch-write captions Sunday night", "Future-you posts in 30 seconds a day")`

const allPacked = `root = Stack([packedNote, doorCard])
packedNote = Callout("success", "Fully packed, dahling", "Suitcase closed, Frenchies confused by the luggage, Aspen awaits.")
doorCard = Card([doorHead, doorList], "sunk")
doorHead = CardHeader("The walking-out-the-door list")
doorList = ListBlock([d1, d2, d3, d4], "number")
d1 = ListItem("Passports / IDs + boarding passes", "Phone AND the paper backup")
d2 = ListItem("Chargers out of the wall", "The classic casualty")
d3 = ListItem("Dog food in the carry-on", "Checked bags get lost; dinner does not")
d4 = ListItem("Thermostat down, plants watered", "Come home to a happy apartment")`

const titleLocked = `root = Stack([lockNote, thumbTip])
lockNote = Callout("success", "Title locked", "'AI built my client's website (I charged $3,400)' — the money reveal. Your audience clicks on receipts, and this one delivers.")
thumbTip = Card([ttHead, ttText], "sunk")
ttHead = CardHeader("Thumbnail note")
ttText = TextContent("Blur the invoice except the total. Readable number at phone size, raised eyebrow, pink accent border — consistent with the last five thumbnails.", "small")`

const readyToPublish = `root = Stack([pubNote, pubList])
pubNote = Callout("success", "Cleared for launch", "Every box ticked. Schedule it for Thursday 9am and go film something with the dogs.")
pubList = ListBlock([pl1, pl2, pl3], "number")
pl1 = ListItem("First hour: pin a comment", "Ask a question — early comments feed the algorithm")
pl2 = ListItem("Post the Short at 2pm", "Different audience, same funnel")
pl3 = ListItem("Check retention Friday morning", "If minute 3 dips, tighten the next cold open")`

/** Keys are normalized (lowercase, punctuation stripped) — see norm(). */
export const FOLLOWUPS: Record<string, string> = {
  'draft the client email for this quote': clientEmail,
  'save this quote': quoteSaved,
  'shot list done': shotListDone,
  'all packed': allPacked,
  'title locked': titleLocked,
  'episode ready to publish': readyToPublish,
}

// --- Fallback for free-text prompts in demo mode (no API key) ---

const fallbackButtons = PRESETS.map(
  (p, i) => `pb${i} = Button(${JSON.stringify(p.prompt)}, null, "secondary")`,
).join('\n')

export const FALLBACK_LANG = `root = Stack([demoNote, menuCard])
demoNote = Callout("info", "Demo mode, dahling", "Without an API key I stream hand-crafted answers for the prompts below. Add your own key in Settings (top right) and I'll generate live UI for anything you ask — the key never leaves this device.")
menuCard = Card([menuHead, menuBtns])
menuHead = CardHeader("Try one of these", "Each one streams in as live, working UI")
menuBtns = Buttons([pb0, pb1, pb2, pb3, pb4, pb5], "column")
${fallbackButtons}`

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Resolve a free-text prompt to a canned response, or null. */
export function matchCanned(prompt: string): { lang: string; presetId?: string } | null {
  const n = norm(prompt)
  if (!n) return null
  const followup = FOLLOWUPS[n]
  if (followup) return { lang: followup }
  for (const p of PRESETS) {
    if (norm(p.prompt) === n || norm(p.label) === n) return { lang: p.lang, presetId: p.id }
  }
  for (const p of PRESETS) {
    if (p.aliases.some((a) => n.includes(norm(a)))) return { lang: p.lang, presetId: p.id }
  }
  return null
}
