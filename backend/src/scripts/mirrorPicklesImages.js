require("dotenv").config();

const fs = require("fs");
const path = require("path");
const {
  cloudinaryConfigured,
  isAlreadyMirrored,
  mirrorPicklesBuffer,
} = require("../lib/mirrorPicklesImage");

function parseArgs(argv) {
  const args = {
    apiUrl: "https://api.auscars.mn",
    page: null,
    limit: 50,
    maxCars: 0,
    headless: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--local") args.apiUrl = "http://localhost:4001";
    else if (a === "--api" && argv[i + 1]) args.apiUrl = argv[++i].replace(/\/$/, "");
    else if (a === "--page" && argv[i + 1]) args.page = Number(argv[++i]) || 1;
    else if (a === "--limit" && argv[i + 1]) args.limit = Number(argv[++i]) || 50;
    else if (a === "--max" && argv[i + 1]) args.maxCars = Number(argv[++i]) || 0;
    else if (a === "--headless") args.headless = true;
  }
  return args;
}

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

async function fetchCarsToMirror(apiUrl, { page, limit }) {
  const cars = [];
  const startPage = page || 1;
  let currentPage = startPage;
  let totalPages = startPage;

  do {
    const url = `${apiUrl}/api/cars?status=auction&source=pickles&page=${currentPage}&limit=${limit}&sort=newest&lite=1`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
    }
    const data = await res.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    totalPages = Number(data?.totalPages) || 1;

    for (const car of items) {
      const img = String(car.image || "");
      if (
        img &&
        !isAlreadyMirrored(img) &&
        img.includes("pickles.com.au") &&
        !img.includes("default-pickles")
      ) {
        cars.push(car);
      }
    }

    if (page) break; // single page mode
    currentPage += 1;
  } while (currentPage <= totalPages);

  return cars;
}

async function downloadImageViaBrowser(page, imageUrl) {
  const result = await page.evaluate(async (url) => {
    try {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) {
        return { ok: false, status: res.status };
      }
      const ct = res.headers.get("content-type") || "";
      if (!ct.startsWith("image/")) {
        return { ok: false, status: res.status, contentType: ct };
      }
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = "";
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      return { ok: true, base64: btoa(binary), contentType: ct };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }, imageUrl);

  if (!result?.ok || !result.base64) {
    return { ok: false, detail: result };
  }
  return { ok: true, buffer: Buffer.from(result.base64, "base64") };
}

async function updateCarImage(apiUrl, carId, imageUrl) {
  const res = await fetch(`${apiUrl}/api/cars/${carId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: imageUrl }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`PUT /api/cars/${carId} failed (${res.status}): ${text}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!cloudinaryConfigured()) {
    console.error("Missing CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET in backend/.env");
    process.exit(1);
  }

  let playwright;
  try {
    playwright = require("playwright-core");
  } catch {
    console.error(
      "playwright-core is not installed. Run:\n  cd backend && npm install --no-save playwright-core",
    );
    process.exit(1);
  }

  const executablePath = findChromeExecutable();
  if (!executablePath) {
    console.error("Chrome not found. Set CHROME_PATH=/path/to/chrome");
    process.exit(1);
  }

  console.log(`Target API: ${args.apiUrl}`);
  let cars = await fetchCarsToMirror(args.apiUrl, {
    page: args.page,
    limit: args.limit,
  });
  if (args.maxCars > 0) {
    cars = cars.slice(0, args.maxCars);
  }
  console.log(`Found ${cars.length} Pickles cars needing image mirroring.`);
  if (cars.length === 0) return;

  const userDataDir = path.join(__dirname, "../../.chrome-pickles-profile");
  const context = await playwright.chromium.launchPersistentContext(userDataDir, {
    executablePath,
    headless: args.headless,
    viewport: { width: 1280, height: 800 },
  });

  try {
    const page = context.pages()[0] || (await context.newPage());
    console.log("Opening https://www.pickles.com.au/ to establish browser session...");
    await page.goto("https://www.pickles.com.au/used/search/lob/salvage/items", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // Give user/browser a moment if Cloudflare shows a check
    await page.waitForTimeout(4000);
    const title = await page.title();
    console.log("Page title:", title);
    if (title.toLowerCase().includes("just a moment")) {
      console.log(
        "Cloudflare check detected in Chrome window — please complete it in the opened browser (waiting up to 60s)...",
      );
      await page.waitForFunction(
        () => !document.title.toLowerCase().includes("just a moment"),
        null,
        { timeout: 60000 },
      );
    }

    let ok = 0;
    let failed = 0;

    for (let i = 0; i < cars.length; i += 1) {
      const car = cars[i];
      const candidates = [car.image, ...(Array.isArray(car.gallery) ? car.gallery : [])].filter(
        (u) => u && typeof u === "string" && u.includes("pickles.com.au") && !u.includes("default-pickles"),
      );

      let mirroredUrl = null;
      for (const candidate of candidates.slice(0, 3)) {
        const dl = await downloadImageViaBrowser(page, candidate);
        if (!dl.ok) continue;
        mirroredUrl = await mirrorPicklesBuffer(dl.buffer, {
          externalId: car.externalId || String(car.id),
        });
        if (mirroredUrl) break;
      }

      if (mirroredUrl) {
        await updateCarImage(args.apiUrl, car.id, mirroredUrl);
        ok += 1;
        console.log(`[${i + 1}/${cars.length}] OK #${car.externalId || car.id} -> ${mirroredUrl}`);
      } else {
        failed += 1;
        console.warn(`[${i + 1}/${cars.length}] FAIL #${car.externalId || car.id} (${car.name})`);
      }

      // Gentle pacing so Cloudflare does not rate-limit
      await page.waitForTimeout(150);
    }

    console.log(`Done! Mirrored: ${ok}, Failed: ${failed}`);
  } finally {
    await context.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
