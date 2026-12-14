const storageKeys = {
  wrap: "qs-code-wrap",
  lineNumbers: "qs-code-line-numbers",
  fontScale: "qs-font-scale",
  wide: "qs-wide-mode",
  revisions: "qs-revised-pages",
  streak: "qs-study-streak",
}

let storageWarningShown = false
let toastTimer: number | undefined
let pomodoroTimer: number | undefined
let pomodoroRemaining = 25 * 60
let pomodoroMode: "focus" | "break" = "focus"
let pomodoroRunning = false
let shortcutsBound = false

function warnStorage(error: unknown): void {
  if (storageWarningShown) return
  storageWarningShown = true
  console.warn("[Quartz Studio] Browser storage is unavailable; preferences won't persist.", error)
}

function readStorage(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch (error) {
    warnStorage(error)
    return fallback
  }
}

function writeStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch (error) {
    warnStorage(error)
    return false
  }
}

function showToast(message: string): void {
  let toast = document.querySelector<HTMLElement>(".qs-toast")
  if (!toast) {
    toast = document.createElement("div")
    toast.className = "qs-toast"
    toast.setAttribute("role", "status")
    toast.setAttribute("aria-live", "polite")
    document.body.append(toast)
  }
  toast.textContent = message
  toast.classList.add("is-visible")
  if (toastTimer !== undefined) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toast?.classList.remove("is-visible"), 1800)
}

function makeButton(label: string, title: string, className = ""): HTMLButtonElement {
  const button = document.createElement("button")
  button.type = "button"
  button.className = `qs-button ${className}`.trim()
  button.textContent = label
  button.title = title
  button.setAttribute("aria-label", title)
  return button
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (clipboardError) {
    try {
      const textarea = document.createElement("textarea")
      textarea.value = text
      textarea.setAttribute("readonly", "")
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.append(textarea)
      textarea.select()
      const copied = document.execCommand("copy")
      textarea.remove()
      return copied
    } catch (fallbackError) {
      console.warn("[Quartz Studio] Could not copy text.", { clipboardError, fallbackError })
      return false
    }
  }
}

function openModal(title: string, content: HTMLElement, className = ""): void {
  closeModal()
  const dialog = document.createElement("dialog")
  dialog.className = `qs-modal ${className}`.trim()

  const header = document.createElement("header")
  const heading = document.createElement("h2")
  heading.textContent = title
  const closeButton = makeButton("Close", "Close dialog", "qs-modal-close")
  closeButton.addEventListener("click", () => dialog.close())
  header.append(heading, closeButton)

  const body = document.createElement("div")
  body.className = "qs-modal-body"
  body.append(content)
  dialog.append(header, body)
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener("close", () => dialog.remove(), { once: true })
  document.body.append(dialog)
  dialog.showModal()
}

function closeModal(): void {
  document
    .querySelectorAll<HTMLDialogElement>(".qs-modal[open]")
    .forEach((dialog) => dialog.close())
}

function codeText(code: HTMLElement): string {
  const lines = code.querySelectorAll<HTMLElement>("[data-line]")
  return lines.length > 0
    ? Array.from(lines, (line) => line.textContent ?? "").join("\n")
    : (code.textContent ?? "").replace(/\n$/, "")
}

function setCodePreference(className: string, key: string, enabled: boolean): void {
  document.querySelectorAll<HTMLElement>(".qs-code-studio").forEach((card) => {
    const classEnabled = className === "is-wrapped" ? enabled : !enabled
    card.classList.toggle(className, classEnabled)
    const action = className === "is-wrapped" ? "wrap" : "line-numbers"
    const button = card.querySelector<HTMLButtonElement>(`[data-code-action="${action}"]`)
    button?.classList.toggle("is-active", enabled)
    button?.setAttribute("aria-pressed", String(enabled))
  })
  writeStorage(key, String(enabled))
}

function enhanceCodeBlocks(): void {
  const initialWrap = readStorage(storageKeys.wrap, "false") === "true"
  const initialLineNumbers = readStorage(storageKeys.lineNumbers, "true") !== "false"
  const figures = document.querySelectorAll<HTMLElement>(
    "article figure[data-rehype-pretty-code-figure]",
  )

  figures.forEach((card) => {
    if (card.dataset.qsCodeStudio === "true") return
    const pre = card.querySelector<HTMLPreElement>("pre")
    const code = pre?.querySelector<HTMLElement>("code")
    if (!pre || !code || code.classList.contains("mermaid")) return

    card.dataset.qsCodeStudio = "true"
    card.classList.add("qs-code-studio")
    card.classList.toggle("is-wrapped", initialWrap)
    card.classList.toggle("is-no-line-numbers", !initialLineNumbers)

    const lineCount =
      code.querySelectorAll("[data-line]").length || codeText(code).split("\n").length
    const title = card
      .querySelector<HTMLElement>("[data-rehype-pretty-code-title]")
      ?.textContent?.trim()
    const language =
      pre.dataset.language ??
      code.dataset.language ??
      code.className.match(/language-([\w+-]+)/)?.[1] ??
      "text"

    const toolbar = document.createElement("div")
    toolbar.className = "qs-code-toolbar"
    const meta = document.createElement("div")
    meta.className = "qs-code-meta"
    const languageBadge = document.createElement("span")
    languageBadge.className = "qs-language-badge"
    languageBadge.textContent = language.toUpperCase()
    const lineCountLabel = document.createElement("span")
    lineCountLabel.className = "qs-line-count"
    lineCountLabel.textContent = `${lineCount} ${lineCount === 1 ? "line" : "lines"}`
    meta.append(languageBadge)
    if (title) {
      const filename = document.createElement("span")
      filename.className = "qs-code-filename"
      filename.textContent = title
      meta.append(filename)
    }
    meta.append(lineCountLabel)

    const actions = document.createElement("div")
    actions.className = "qs-code-actions"
    const wrapButton = makeButton("Wrap", "Toggle word wrapping")
    wrapButton.dataset.codeAction = "wrap"
    wrapButton.classList.toggle("is-active", initialWrap)
    wrapButton.setAttribute("aria-pressed", String(initialWrap))
    wrapButton.addEventListener("click", () => {
      const enabled = !card.classList.contains("is-wrapped")
      setCodePreference("is-wrapped", storageKeys.wrap, enabled)
    })

    const lineButton = makeButton("# Lines", "Toggle line numbers")
    lineButton.dataset.codeAction = "line-numbers"
    lineButton.classList.toggle("is-active", initialLineNumbers)
    lineButton.setAttribute("aria-pressed", String(initialLineNumbers))
    lineButton.addEventListener("click", () => {
      const enabled = card.classList.contains("is-no-line-numbers")
      setCodePreference("is-no-line-numbers", storageKeys.lineNumbers, enabled)
    })

    const copyButton = makeButton("Copy", "Copy code")
    copyButton.addEventListener("click", async () => {
      if (!(await copyText(codeText(code)))) {
        showToast("Couldn't copy code")
        return
      }
      copyButton.textContent = "Copied"
      showToast("Code copied")
      window.setTimeout(() => {
        if (copyButton.isConnected) copyButton.textContent = "Copy"
      }, 1500)
    })

    const focusButton = makeButton("Focus", "Open code in focus view")
    focusButton.addEventListener("click", () => {
      const clone = pre.cloneNode(true) as HTMLPreElement
      clone.querySelectorAll(".clipboard-button").forEach((button) => button.remove())
      const content = document.createElement("div")
      content.className = "qs-code-focus"
      content.classList.toggle("is-wrapped", card.classList.contains("is-wrapped"))
      content.classList.toggle("is-no-line-numbers", card.classList.contains("is-no-line-numbers"))
      content.append(clone)
      openModal(title ? `${title} · ${language.toUpperCase()}` : language.toUpperCase(), content)
    })

    actions.append(wrapButton, lineButton)
    if (lineCount > 28) {
      const foldButton = makeButton("Fold", "Collapse or expand code")
      foldButton.addEventListener("click", () => {
        const folded = card.classList.toggle("is-folded")
        foldButton.textContent = folded ? `Expand (${lineCount})` : "Fold"
        foldButton.setAttribute("aria-expanded", String(!folded))
      })
      actions.append(foldButton)
    }
    actions.append(focusButton, copyButton)
    toolbar.append(meta, actions)
    card.prepend(toolbar)
  })
}

function mermaidSource(diagram: HTMLElement): string {
  const source = diagram.querySelector<HTMLElement>(".mermaid")?.getAttribute("data-clipboard")
  if (!source) return ""
  try {
    const decoded: unknown = JSON.parse(source)
    return typeof decoded === "string" ? decoded : source
  } catch {
    return source
  }
}

function enhanceMermaid(): void {
  document.querySelectorAll<HTMLElement>("article .mermaid-diagram").forEach((diagram) => {
    if (diagram.dataset.qsMermaidStudio === "true") return
    diagram.dataset.qsMermaidStudio = "true"
    const source = mermaidSource(diagram)

    const card = document.createElement("section")
    card.className = "qs-mermaid-studio"
    card.dataset.view = "diagram"
    const toolbar = document.createElement("div")
    toolbar.className = "qs-mermaid-toolbar"
    const modes = document.createElement("div")
    modes.className = "qs-mermaid-modes"

    const modeButtons = (["Diagram", "Code", "Both"] as const).map((mode) => {
      const button = makeButton(mode, `Show ${mode.toLowerCase()} view`, "qs-mode-button")
      button.setAttribute("aria-pressed", String(mode === "Diagram"))
      button.addEventListener("click", () => {
        card.dataset.view = mode.toLowerCase()
        modeButtons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)))
      })
      modes.append(button)
      return button
    })

    const actions = document.createElement("div")
    actions.className = "qs-mermaid-actions"
    const copyButton = makeButton("Copy source", "Copy Mermaid source")
    copyButton.addEventListener("click", async () => {
      if (!source) {
        showToast("Mermaid source is unavailable")
        return
      }
      showToast((await copyText(source)) ? "Diagram source copied" : "Couldn't copy source")
    })

    const downloadButton = makeButton("Download SVG", "Download diagram as SVG")
    downloadButton.addEventListener("click", () => {
      const svg = diagram.querySelector<SVGSVGElement>("svg")
      if (!svg) {
        showToast("Diagram is still rendering")
        return
      }
      const copy = svg.cloneNode(true) as SVGSVGElement
      if (!copy.hasAttribute("xmlns")) {
        copy.setAttribute("xmlns", "http://www.w3.org/2000/svg")
      }
      const blob = new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml;charset=utf-8",
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = "diagram.svg"
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    })
    actions.append(copyButton, downloadButton)
    toolbar.append(modes, actions)

    const body = document.createElement("div")
    body.className = "qs-mermaid-body"
    const codePane = document.createElement("pre")
    codePane.className = "qs-mermaid-source"
    const code = document.createElement("code")
    code.textContent = source || "Diagram source unavailable"
    codePane.append(code)
    body.append(codePane)
    card.append(toolbar, body)
    card.dataset.qsMermaidStudio = "true"
    const parent = diagram.parentNode
    if (!parent) return
    parent.insertBefore(card, diagram)
    body.append(diagram)
  })
}

function enhanceImages(): void {
  document.querySelectorAll<HTMLImageElement>("article img:not(a img)").forEach((image) => {
    if (image.dataset.qsLightbox === "true") return
    image.dataset.qsLightbox = "true"
    image.classList.add("qs-zoomable-image")
    image.title = image.alt ? `${image.alt} (open full size)` : "Open full size"
    image.addEventListener("click", () => {
      const preview = document.createElement("img")
      preview.src = image.currentSrc || image.src
      preview.alt = image.alt
      preview.className = "qs-lightbox-image"
      openModal(image.alt || "Image preview", preview, "qs-image-modal")
    })
  })
}

function setupReadingProgress(): void {
  let bar = document.querySelector<HTMLElement>(".qs-reading-progress")
  if (!bar) {
    bar = document.createElement("div")
    bar.className = "qs-reading-progress"
    bar.setAttribute("aria-hidden", "true")
    document.body.prepend(bar)
  }
  const update = () => {
    const root = document.documentElement
    const total = root.scrollHeight - root.clientHeight
    const progress = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0
    bar!.style.transform = `scaleX(${progress / 100})`
  }
  update()
  window.addEventListener("scroll", update, { passive: true })
  window.addEventListener("resize", update, { passive: true })
  window.addCleanup(() => {
    window.removeEventListener("scroll", update)
    window.removeEventListener("resize", update)
    bar?.remove()
  })
}

type RevisionEntry = { count: number; last: string }
type RevisionMap = Record<string, RevisionEntry>
type Streak = { count: number; lastDate: string }

function readRevisionMap(): RevisionMap {
  try {
    const parsed: unknown = JSON.parse(readStorage(storageKeys.revisions, "{}"))
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return {}
    const revisions: RevisionMap = {}
    for (const [slug, value] of Object.entries(parsed)) {
      if (value === null || typeof value !== "object") continue
      const count = Reflect.get(value, "count")
      const last = Reflect.get(value, "last")
      if (typeof count === "number" && Number.isFinite(count) && typeof last === "string") {
        revisions[slug] = { count, last }
      }
    }
    return revisions
  } catch (error) {
    console.warn("[Quartz Studio] Could not read revision history.", error)
    return {}
  }
}

function readStreak(): Streak {
  try {
    const parsed: unknown = JSON.parse(readStorage(storageKeys.streak, '{"count":0,"lastDate":""}'))
    if (parsed !== null && typeof parsed === "object") {
      const count = Reflect.get(parsed, "count")
      const lastDate = Reflect.get(parsed, "lastDate")
      if (typeof count === "number" && Number.isFinite(count) && typeof lastDate === "string") {
        return { count, lastDate }
      }
    }
  } catch (error) {
    console.warn("[Quartz Studio] Could not read study streak.", error)
  }
  return { count: 0, lastDate: "" }
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function updateStreak(): Streak {
  const today = dateKey(new Date())
  const previous = readStreak()
  if (previous.lastDate === today) return previous
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const next = {
    count: previous.lastDate === dateKey(yesterday) ? previous.count + 1 : 1,
    lastDate: today,
  }
  writeStorage(storageKeys.streak, JSON.stringify(next))
  return next
}

function setupStudyBar(): void {
  const article = document.querySelector<HTMLElement>("article[data-quartz-plugin='content-page']")
  const slug = document.body.dataset.slug
  if (!article || !slug || slug === "404" || article.parentElement?.querySelector(".qs-study-bar"))
    return

  const bar = document.createElement("div")
  bar.className = "qs-study-bar"
  const reviseButton = makeButton("Mark revised", "Mark this note as revised")
  reviseButton.classList.add("qs-revise-button")
  const stats = document.createElement("div")
  stats.className = "qs-study-stats"

  const renderRevisionState = () => {
    const revisions = readRevisionMap()
    const entry = revisions[slug]
    reviseButton.textContent = entry ? `Revised ${entry.count}×` : "Mark revised"
    reviseButton.classList.toggle("is-done", Boolean(entry))
    reviseButton.setAttribute("aria-pressed", String(Boolean(entry)))
    stats.replaceChildren()
    const revisedCount = document.createElement("span")
    revisedCount.textContent = `${Object.keys(revisions).length} revised`
    const streak = document.createElement("span")
    streak.className = "qs-streak"
    streak.textContent = `${readStreak().count} day streak`
    stats.append(revisedCount, streak)
  }

  reviseButton.addEventListener("click", () => {
    const revisions = readRevisionMap()
    const previous = revisions[slug]
    revisions[slug] = { count: (previous?.count ?? 0) + 1, last: dateKey(new Date()) }
    const saved = writeStorage(storageKeys.revisions, JSON.stringify(revisions))
    updateStreak()
    renderRevisionState()
    showToast(saved ? "Revision marked" : "Revision marked for this session only")
  })
  renderRevisionState()

  const controls = document.createElement("div")
  controls.className = "qs-reading-controls"
  const fontButton = (label: string, delta: number, title: string) => {
    const button = makeButton(label, title)
    button.addEventListener("click", () => {
      const current = Number(readStorage(storageKeys.fontScale, "1")) || 1
      const next = Math.min(1.3, Math.max(0.85, Number((current + delta).toFixed(2))))
      document.documentElement.style.setProperty("--qs-font-scale", String(next))
      writeStorage(storageKeys.fontScale, String(next))
    })
    return button
  }
  controls.append(
    fontButton("A−", -0.05, "Decrease reading size"),
    fontButton("A+", 0.05, "Increase reading size"),
  )

  const wideButton = makeButton("Wide", "Toggle wide reading mode")
  const setWide = (wide: boolean) => {
    document.documentElement.classList.toggle("qs-wide-mode", wide)
    wideButton.classList.toggle("is-active", wide)
    wideButton.setAttribute("aria-pressed", String(wide))
    writeStorage(storageKeys.wide, String(wide))
  }
  setWide(readStorage(storageKeys.wide, "false") === "true")
  wideButton.addEventListener("click", () =>
    setWide(!document.documentElement.classList.contains("qs-wide-mode")),
  )
  controls.append(wideButton)
  bar.append(reviseButton, stats, controls)
  article.parentElement?.insertBefore(bar, article)
  document.documentElement.style.setProperty(
    "--qs-font-scale",
    readStorage(storageKeys.fontScale, "1"),
  )
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`
}

function renderPomodoro(): void {
  const display = document.querySelector<HTMLButtonElement>(".qs-pomodoro-display")
  if (display) {
    display.textContent = formatTime(pomodoroRemaining)
    display.classList.toggle("is-running", pomodoroRunning)
    display.setAttribute("aria-label", `${pomodoroMode} timer ${formatTime(pomodoroRemaining)}`)
  }
  const mode = document.querySelector<HTMLButtonElement>(".qs-pomodoro-mode")
  if (mode) mode.textContent = pomodoroMode === "focus" ? "Focus" : "Break"
  const toggle = document.querySelector<HTMLButtonElement>(".qs-pomodoro-toggle")
  if (toggle) toggle.textContent = pomodoroRunning ? "Pause" : "Start"
}

function playChime(): void {
  if (!window.AudioContext) {
    console.warn("[Quartz Studio] AudioContext is unavailable; timer ended without a chime.")
    return
  }
  try {
    const context = new AudioContext()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(587, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.25)
    gain.gain.setValueAtTime(0.07, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.55)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.55)
    oscillator.addEventListener("ended", () => void context.close(), { once: true })
  } catch (error) {
    console.warn("[Quartz Studio] Could not play the timer chime.", error)
  }
}

function setupFloatingDock(): void {
  if (document.querySelector(".qs-floating-dock")) return
  const dock = document.createElement("aside")
  dock.className = "qs-floating-dock"
  dock.setAttribute("aria-label", "Study tools")

  const timer = document.createElement("div")
  timer.className = "qs-pomodoro"
  const display = makeButton(formatTime(pomodoroRemaining), "Pomodoro timer", "qs-pomodoro-display")
  display.addEventListener("click", () => {
    if (pomodoroRunning) {
      if (pomodoroTimer !== undefined) window.clearInterval(pomodoroTimer)
      pomodoroTimer = undefined
      pomodoroRunning = false
    } else {
      pomodoroRunning = true
      pomodoroTimer = window.setInterval(() => {
        if (pomodoroRemaining > 0) {
          pomodoroRemaining -= 1
          renderPomodoro()
          return
        }
        if (pomodoroTimer !== undefined) window.clearInterval(pomodoroTimer)
        pomodoroTimer = undefined
        pomodoroRunning = false
        playChime()
        showToast(pomodoroMode === "focus" ? "Focus session complete" : "Break complete")
        pomodoroMode = pomodoroMode === "focus" ? "break" : "focus"
        pomodoroRemaining = pomodoroMode === "focus" ? 25 * 60 : 5 * 60
        renderPomodoro()
      }, 1000)
    }
    renderPomodoro()
  })

  const controls = document.createElement("div")
  controls.className = "qs-pomodoro-controls"
  const toggle = makeButton("Start", "Start or pause timer", "qs-pomodoro-toggle")
  toggle.addEventListener("click", () => display.click())
  const mode = makeButton("Focus", "Switch focus or break duration", "qs-pomodoro-mode")
  mode.addEventListener("click", () => {
    if (pomodoroTimer !== undefined) window.clearInterval(pomodoroTimer)
    pomodoroTimer = undefined
    pomodoroRunning = false
    pomodoroMode = pomodoroMode === "focus" ? "break" : "focus"
    pomodoroRemaining = pomodoroMode === "focus" ? 25 * 60 : 5 * 60
    renderPomodoro()
  })
  const reset = makeButton("Reset", "Reset timer")
  reset.addEventListener("click", () => {
    if (pomodoroTimer !== undefined) window.clearInterval(pomodoroTimer)
    pomodoroTimer = undefined
    pomodoroRunning = false
    pomodoroRemaining = pomodoroMode === "focus" ? 25 * 60 : 5 * 60
    renderPomodoro()
  })
  controls.append(toggle, mode, reset)
  timer.append(display, controls)

  const collapse = makeButton("−", "Collapse study timer", "qs-dock-collapse")
  collapse.setAttribute("aria-expanded", "true")
  collapse.addEventListener("click", () => {
    const collapsed = dock.classList.toggle("is-collapsed")
    collapse.textContent = collapsed ? "+" : "−"
    collapse.setAttribute("aria-expanded", String(!collapsed))
  })

  const backToTop = makeButton("↑", "Back to top", "qs-back-to-top")
  const updateTopButton = () => backToTop.classList.toggle("is-visible", window.scrollY > 360)
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }))
  window.addEventListener("scroll", updateTopButton, { passive: true })
  updateTopButton()
  dock.append(timer, collapse, backToTop)
  document.body.append(dock)
  renderPomodoro()
  window.addCleanup(() => {
    window.removeEventListener("scroll", updateTopButton)
    dock.remove()
  })
}

function setupKeyboardShortcuts(): void {
  if (shortcutsBound) return
  shortcutsBound = true
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal()
      return
    }
    const target = event.target
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    ) {
      return
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (event.key.toLowerCase() === "w") {
      event.preventDefault()
      const button = document.querySelector<HTMLButtonElement>(
        ".qs-reading-controls button[aria-pressed]",
      )
      button?.click()
    } else if (event.key.toLowerCase() === "t") {
      event.preventDefault()
      window.scrollTo({ top: 0, behavior: "smooth" })
    } else if (event.key === "?") {
      event.preventDefault()
      const list = document.createElement("ul")
      for (const [key, description] of [
        ["W", "Toggle wide reading mode"],
        ["T", "Scroll to the top"],
        ["Esc", "Close the open dialog"],
      ]) {
        const item = document.createElement("li")
        const shortcut = document.createElement("kbd")
        shortcut.textContent = key
        item.append(shortcut, document.createTextNode(` ${description}`))
        list.append(item)
      }
      openModal("Keyboard shortcuts", list, "qs-shortcuts-modal")
    }
  })
}

function initializeStudio(): void {
  setupReadingProgress()
  setupFloatingDock()
  setupKeyboardShortcuts()
  setupStudyBar()
  enhanceCodeBlocks()
  enhanceMermaid()
  enhanceImages()

  const article = document.querySelector("article")
  if (article) {
    const observer = new MutationObserver(() => {
      enhanceCodeBlocks()
      enhanceMermaid()
      enhanceImages()
    })
    observer.observe(article, { childList: true, subtree: true })
    window.addCleanup(() => observer.disconnect())
  }
}

document.addEventListener("nav", initializeStudio)
