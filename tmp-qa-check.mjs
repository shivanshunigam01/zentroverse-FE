import puppeteer from "puppeteer-core"

const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url")
const payload = Buffer.from(
  JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 })
).toString("base64url")
const token = `${header}.${payload}.x`

const user = {
  id: "1",
  organizationId: "1",
  organizationName: "Acme",
  employeeId: null,
  name: "Admin",
  email: "admin@example.com",
  role: "SUPER_ADMIN",
  isActive: true,
  lastLogin: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox"],
})

const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 800 })
await page.evaluateOnNewDocument(
  (session) => {
    localStorage.setItem("peopleflow-auth", JSON.stringify(session))
  },
  { accessToken: token, refreshToken: null, user }
)

await page.goto("http://localhost:8080/hr/dashboard", { waitUntil: "networkidle2", timeout: 30000 })
await page.waitForSelector("header", { timeout: 15000 })
await new Promise((r) => setTimeout(r, 1500))

const before = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll("button")].map((el) => ({
    text: el.textContent?.trim().slice(0, 80),
    hidden: el.hidden,
    rect: el.getBoundingClientRect().toJSON(),
  }))
  return {
    url: location.href,
    buttons,
    bodyText: document.body.innerText.slice(0, 500),
  }
})

const trigger = await page.evaluateHandle(() =>
  [...document.querySelectorAll("button")].find((el) => el.textContent?.includes("Quick Actions"))
)
const exists = await page.evaluate((el) => Boolean(el), trigger)

if (exists) {
  await trigger.click()
  await new Promise((r) => setTimeout(r, 500))
}

const after = await page.evaluate(() => {
  const popup = document.querySelector("[data-slot='dropdown-menu-content']")
  const positioner = popup?.parentElement
  const items = [...document.querySelectorAll("[data-slot='dropdown-menu-item']")].map((el) => ({
    text: el.textContent?.trim().slice(0, 80),
    rect: el.getBoundingClientRect().toJSON(),
  }))
  const style = popup ? getComputedStyle(popup) : null
  const pStyle = positioner ? getComputedStyle(positioner) : null
  return {
    popup: popup
      ? {
          text: popup.textContent?.trim().slice(0, 300),
          rect: popup.getBoundingClientRect().toJSON(),
          overflow: style.overflow,
          maxHeight: style.maxHeight,
          opacity: style.opacity,
          display: style.display,
          visibility: style.visibility,
          width: style.width,
          height: style.height,
          className: popup.className,
        }
      : null,
    positioner: positioner
      ? {
          hidden: positioner.hidden,
          rect: positioner.getBoundingClientRect().toJSON(),
          opacity: pStyle.opacity,
          display: pStyle.display,
          position: pStyle.position,
          zIndex: pStyle.zIndex,
          top: positioner.style.top,
          left: positioner.style.left,
        }
      : null,
    items,
  }
})

console.log(JSON.stringify({ before, exists, after }, null, 2))
await browser.close()
