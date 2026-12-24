const PICKLES_BASE_URL = "https://www.pickles.com.au";
const PICKLES_SEARCH_URL = `${PICKLES_BASE_URL}/used/search/lob/salvage/items`;

const DEFAULT_AUD_TO_MNT = Number(process.env.PICKLES_AUD_TO_MNT) || 2300;
const DEFAULT_BUY_METHOD = "Pickles Live";
const DEFAULT_MIN_YEAR = 2015;
const DEFAULT_MAX_ODOMETER = 200000;

const DEFAULT_PICKLES_MAKES = [
  "Audi",
  "BMW",
  "BYD",
  "CHERY",
  "Chevrolet",
  "CUPRA",
  "Ford",
  "GEELY",
  "Haval",
  "Honda",
  "Hyundai",
  "Infiniti",
  "Iveco",
  "Jaguar",
  "Jeep",
  "Kia",
  "Land Rover",
  "LDV",
  "Lexus",
  "Mazda",
  "Mercedes-Benz",
  "MG",
  "Mini",
  "Mitsubishi",
  "Nissan",
  "Porsche",
  "RAM",
  "Subaru",
  "TESLA",
  "Toyota",
  "Volkswagen",
  "Volvo",
];

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function encodeDoubleFilter(pairs) {
  const inner = pairs
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");
  return encodeURIComponent(inner);
}

function buildSearchUrl({
  page = 1,
  buyMethod = DEFAULT_BUY_METHOD,
  minYear = DEFAULT_MIN_YEAR,
  maxOdometer = DEFAULT_MAX_ODOMETER,
} = {}) {
  const pairs = [];
  let idx = 0;

  if (buyMethod) {
    pairs.push([`and[${idx}][or][0][buyMethod]`, buyMethod]);
    idx += 1;
  }
  if (Number.isFinite(minYear) && minYear > 0) {
    pairs.push([`and[${idx}][year][ge]`, minYear]);
    idx += 1;
  }
  if (Number.isFinite(maxOdometer) && maxOdometer > 0) {
    pairs.push([`and[${idx}][odometer][le]`, maxOdometer]);
    idx += 1;
  }

  const params = new URLSearchParams();
  let url = PICKLES_SEARCH_URL;
  if (pairs.length > 0) {
    url += `?filter=${encodeDoubleFilter(pairs)}`;
    if (page > 1) {
      url += `&page=${page}`;
    }
  } else if (page > 1) {
    params.set("page", String(page));
    url += `?${params.toString()}`;
  }

  return url;
}

function extractBalancedDelim(text, startIndex, openChar, closeChar) {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return { raw: text.slice(startIndex, i + 1), end: i + 1 };
      }
    }
  }
  return null;
}

function extractBalancedJson(text, startBraceIndex) {
  return extractBalancedDelim(text, startBraceIndex, "{", "}");
}

function findEnclosingObjectStart(text, index) {
  let depth = 0;
  let inString = false;

  for (let i = index - 1; i >= 0; i -= 1) {
    const ch = text[i];
    if (ch === '"') {
      let backslashes = 0;
      for (let j = i - 1; j >= 0 && text[j] === "\\"; j -= 1) {
        backslashes += 1;
      }
      if (backslashes % 2 === 0) {
        inString = !inString;
      }
      continue;
    }
    if (inString) continue;
    if (ch === "}") depth += 1;
    else if (ch === "{") {
      if (depth === 0) return i;
      depth -= 1;
    }
  }
  return -1;
}

function mapBodyType(bodyType, vFactsClass = "", shortDescription = "") {
  const hay = `${bodyType || ""} ${vFactsClass || ""} ${shortDescription}`.toLowerCase();
  if (hay.includes("suv") || hay.includes("wagon")) return "SUV";
  if (hay.includes("hatch")) return "Hatchback";
  if (hay.includes("sedan")) return "Sedan";
  if (
    hay.includes("ute") ||
    hay.includes("pickup") ||
    hay.includes("utility") ||
    hay.includes("cab chassis")
  ) {
    return "Pickup";
  }
  if (hay.includes("mpv") || hay.includes("van") || hay.includes("people mover") || hay.includes("bus")) {
    return "MPV";
  }
  if (hay.includes("coupe") || hay.includes("convertible") || hay.includes("cabriolet") || hay.includes("sport")) {
    return "Sport";
  }
  return "Sedan";
}

function mapFuelType(fuelType) {
  const fuel = String(fuelType || "").toLowerCase();
  if (fuel.includes("hybrid")) return "HEV";
  if (fuel.includes("electric") || fuel === "ev" || fuel.includes("bev")) return "EV";
  if (fuel.includes("diesel")) return "Diesel";
  return "Petrol";
}

function mapDrivetrain(driveType) {
  const drive = String(driveType || "").toUpperCase();
  if (drive.includes("AWD") || drive.includes("4WD") || drive.includes("4X4") || drive.includes("ALL WHEEL") || drive.includes("FOUR WHEEL")) {
    return "AWD";
  }
  if (drive.includes("FWD") || drive.includes("FRONT WHEEL")) return "FWD";
  return "2WD";
}

function audToMnt(amountAud) {
  if (!amountAud || amountAud <= 0) return 0;
  return Math.round(amountAud * DEFAULT_AUD_TO_MNT);
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatDateAu(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTimeAu(value, timezone) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return d.toLocaleString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      ...(timezone ? { timeZone: timezone } : {}),
    });
  } catch {
    return d.toISOString();
  }
}

function extractTotalResults(html) {
  const match = html.match(/([\d,]+)\s*(?:RESULTS|results)/);
  if (!match) return 0;
  return Number(match[1].replace(/,/g, "")) || 0;
}

function normalizeSearchObj(obj) {
  const stock = String(obj.stockNumber || obj.id || "");
  if (!stock) return null;
  return {
    externalId: stock,
    make: obj.make || "",
    model: obj.model || "",
    series: obj.series || "",
    seriesModelYear: obj.seriesModelYear || "",
    badge: obj.badge || "",
    title: obj.title || "",
    year: Number(obj.year) || 0,
    odometer: Number(obj.odometer ?? obj.kilometres) || 0,
    fuelTypeRaw: obj.fuelType || "",
    driveType: obj.driveType || "",
    body: obj.body || "",
    doors: Number(obj.doors) || 0,
    seats: Number(obj.seats) || 0,
    cylinders: Number(obj.cylinders) || 0,
    engineCapacityInLitres: obj.engineCapacityInLitres ?? null,
    colour: obj.colour || obj.genericColour || "",
    buyMethod: obj.buyMethod || "",
    salvage: obj.salvage || "",
    wovr: obj.wovr || "",
    buyNowPriceAud: Number(obj.buyNowPrice) || 0,
    listPriceAud: Number(obj.price) || 0,
    highestBidAud: Number(obj.highestBid) || 0,
    minimumBidAud: Number(obj.minimumBid) || 0,
    productBidEnd: obj.productBidEnd || obj.expiryDate || null,
    productId: obj.productId || "",
    vFactsClass: obj.vFactsClass || "",
    productTypeTitle: obj.productType?.title || "",
    shortDescription: obj.shortDescription || "",
    redbookDescription: obj.redbookDescription || "",
    power: Number(obj.power) || Number(obj.horsePower) || 0,
    transmission: obj.transmission || "",
    registrationJurisdiction: obj.registrationJurisdiction || "",
    registrationNumber: obj.registrationNumber || "",
    vin: obj.vin || "",
    vendorName: obj.vendorName || "",
    itemLoB: obj.itemLoB || "salvage",
    hasKeys: obj.keys ?? obj.hasKeys ?? null,
    spareKeys: obj.spareKeys ?? null,
    imageUrl: obj.imageUrl || obj.thumbnailUrl || "",
  };
}

function extractItemsFromRsc(rscText) {
  const byStock = new Map();

  // Fast path: parse the search "value":[...] array directly
  const valueMarker = '"value":[{"@search.score"';
  const valueIdx = rscText.indexOf(valueMarker);
  if (valueIdx >= 0) {
    const arrStart = valueIdx + '"value":'.length;
    const extracted = extractBalancedDelim(rscText, arrStart, "[", "]");
    if (extracted) {
      try {
        const list = JSON.parse(extracted.raw);
        if (Array.isArray(list)) {
          for (const obj of list) {
            const norm = normalizeSearchObj(obj);
            if (norm && !byStock.has(norm.externalId)) {
              byStock.set(norm.externalId, norm);
            }
          }
          if (byStock.size > 0) {
            return [...byStock.values()];
          }
        }
      } catch {
        // Fall through to object-by-object extraction
      }
    }
  }

  const stockRe = /"stockNumber":"(\d+)"/g;
  let match;
  while ((match = stockRe.exec(rscText))) {
    const stock = match[1];
    if (byStock.has(stock)) continue;

    let obj = null;
    const objStart = findEnclosingObjectStart(rscText, match.index);
    if (objStart >= 0) {
      const extracted = extractBalancedJson(rscText, objStart);
      if (extracted) {
        try {
          obj = JSON.parse(extracted.raw);
        } catch {
          obj = null;
        }
      }
    }

    if (!obj || String(obj.stockNumber) !== stock) continue;
    const norm = normalizeSearchObj(obj);
    if (norm) byStock.set(norm.externalId, norm);
  }

  return [...byStock.values()];
}

function normalizeImageUrl(src) {
  if (!src) return "";
  if (src.startsWith("/used/_next/image?")) {
    try {
      const params = new URL(src, PICKLES_BASE_URL).searchParams;
      const nested = params.get("url");
      if (nested) {
        return nested.startsWith("http")
          ? nested
          : `${PICKLES_BASE_URL}${nested.startsWith("/") ? nested : `/${nested}`}`;
      }
    } catch {
      return "";
    }
  }
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return `${PICKLES_BASE_URL}${src}`;
  return src;
}

function upgradePicklesImageUrl(url) {
  if (!url) return "";
  const normalized = normalizeImageUrl(url);
  if (normalized.includes("/images/transform/w_search/")) {
    return normalized.replace("/images/transform/w_search/", "/images/transform/w_detail/");
  }
  return normalized;
}

function extractCardsFromHtml(html) {
  const cards = new Map();
  const blockRe =
    /id="ps-ccg-grid-card-main-(\d+)"[\s\S]*?(?=id="ps-ccg-grid-card-main-\d+"|$)/g;
  let block;

  while ((block = blockRe.exec(html))) {
    const stock = block[1];
    const chunk = block[0];
    const imgMatch = chunk.match(/<img[^>]+src="([^"]+)"/);
    const hrefMatch = chunk.match(/href="(\/used\/details\/[^"]+)"/);
    const titleMatch = chunk.match(/>\s*(\d{4}\s+[^<\n]+)\s*</);
    const locationMatch = chunk.match(
      />([A-Za-z][^<]{2,50},\s*(?:NSW|VIC|QLD|WA|SA|TAS|ACT|NT))</,
    );

    cards.set(stock, {
      image: normalizeImageUrl(imgMatch?.[1] || ""),
      sourcePath: hrefMatch?.[1] || "",
      cardTitle: titleMatch?.[1]?.trim() || "",
      location: locationMatch?.[1]?.trim() || "",
    });
  }

  return cards;
}

function extractAssetFromDetailRsc(rscText) {
  const marker = '"asset":{';
  const start = rscText.indexOf(marker);
  if (start < 0) return null;
  const extracted = extractBalancedJson(rscText, start + marker.length - 1);
  if (!extracted) return null;
  try {
    return JSON.parse(extracted.raw);
  } catch {
    return null;
  }
}

function buildDetailGallery(asset, fallbackImage) {
  const seen = new Set();
  const items = [];

  const rawImages = Array.isArray(asset?.assetImages)
    ? [...asset.assetImages]
        .filter((img) => img && img.isActive !== false && img.cdnUrl)
        .sort((a, b) => (Number(a.sequenceNumber) || 999) - (Number(b.sequenceNumber) || 999))
    : [];

  for (const img of rawImages) {
    const url = upgradePicklesImageUrl(img.cdnUrl);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    items.push({
      image: url,
      tag: img.imageSubType || img.imageType || "Зураг",
      category: String(img.imageSubType || "exterior").toLowerCase(),
      caption: [img.imageSubType, img.imageType].filter(Boolean).join(" · ") || "Pickles photo",
    });
  }

  if (items.length === 0 && fallbackImage) {
    const url = upgradePicklesImageUrl(fallbackImage);
    if (url) {
      items.push({
        image: url,
        tag: "Зураг",
        category: "exterior",
        caption: "Pickles photo",
      });
    }
  }

  return items;
}

function boolLabel(val) {
  if (val === true) return "Тийм";
  if (val === false) return "Үгүй";
  return "";
}

function buildSpecsFromAuction(auction, carLike) {
  const metrics = [
    auction.odometer ? { value: `${auction.odometer.toLocaleString("en-AU")} km`, label: "Гүйлт" } : null,
    carLike.year ? { value: String(carLike.year), label: "Үйлдвэрлэсэн он" } : null,
    auction.wovrStatus ? { value: auction.wovrStatus, label: "WOVR төлөв" } : null,
    auction.engineCapacity
      ? {
          value: `${auction.engineCapacity} ${auction.engineCapacityUnit || "L"}`.trim(),
          label: "Хөдөлгүүр",
        }
      : carLike.powerKw > 0
        ? { value: `${carLike.powerKw} кВт`, label: "Хүчин чадал" }
        : null,
  ].filter(Boolean);

  const row = (label, value) => {
    const str = value === null || value === undefined ? "" : String(value).trim();
    return str ? { label, value: str } : null;
  };

  const groups = [
    {
      title: "Ерөнхий мэдээлэл",
      rows: [
        row("Stock №", auction.stockNumber),
        row("Брэнд", carLike.brand),
        row("Загвар", auction.model),
        row("Сери / Хувилбар", [auction.series, auction.subSeries, auction.seriesModelyear].filter(Boolean).join(" ")),
        row("Он", carLike.year),
        row("Биеийн төрөл", auction.bodyType || carLike.type),
        row("Өнгө", auction.primaryColour || carLike.color),
        row("Үйлдвэрийн өнгө", auction.manufacturerColour),
        row("Гүйлт", auction.odometer ? `${auction.odometer.toLocaleString("en-AU")} km (${auction.odometerUnit || "odometer"})` : ""),
        row("Суудлын тоо", auction.noOfSeats || carLike.seats),
        row("Хаалганы тоо", auction.noOfDoors),
      ].filter(Boolean),
    },
    {
      title: "Хөдөлгүүр ба хурдны хайрцаг",
      rows: [
        row("Түлшний төрөл", auction.fuelType || carLike.fuelType),
        row("Түлшний систем", auction.fuelSystem),
        row("Түлш зарцуулалт", auction.fuelEconomy ? `${auction.fuelEconomy} L/100km` : ""),
        row("Хөдөлгүүр багтаамж", auction.engineCapacity ? `${auction.engineCapacity} ${auction.engineCapacityUnit || "L"}`.trim() : ""),
        row("Цилиндрийн тоо", auction.numberOfCylinders),
        row("Хурдны хайрцаг", auction.transmission),
        row("Арааны тоо", auction.noOfGears),
        row("Хөтлөгч", auction.driveType || carLike.drivetrain),
        row("Морины хүч", auction.horsePower ? `${auction.horsePower} hp` : ""),
        row("Хүчин чадал", carLike.powerKw > 0 ? `${carLike.powerKw} кВт` : ""),
      ].filter(Boolean),
    },
    {
      title: "Бүртгэл ба огноо",
      rows: [
        row("VIN", auction.vin),
        row("Chassis №", auction.chassisNumber),
        row("Улсын дугаар", auction.registrationNumber),
        row("Бүртгэл дуусах", formatDateAu(auction.registrationExpiryDate)),
        row("Бүртгэлийн муж", auction.state),
        row("Дугаартай эсэх", boolLabel(auction.plates)),
        row("Үйлдвэрлэсэн огноо", auction.buildDate),
        row("Compliance огноо", auction.complianceDate),
        row("Compliance хавтан", boolLabel(auction.compliancePlateStatus)),
      ].filter(Boolean),
    },
    {
      title: "Гэмтэл ба нөхцөл байдал",
      rows: [
        row("WOVR төлөв", auction.wovrStatus),
        row("Salvage эсэх", boolLabel(auction.salvageStatus)),
        row("Гэмтлийн төрөл", Array.isArray(auction.incidentTypes) ? auction.incidentTypes.join(", ") : ""),
        row("Түлхүүртэй эсэх", boolLabel(auction.hasKeys)),
        row("Нөөц түлхүүр", boolLabel(auction.hasSpareKeys)),
        row("Жолоодох боломжтой", boolLabel(auction.driveable)),
        row("Хөдөлгүүр асах эсэх", boolLabel(auction.doesEngineStarts)),
        row("Сервис дэвтэр", boolLabel(auction.serviceBooks)),
        row("Эзэмшигчийн гарын авлага", boolLabel(auction.ownersManual)),
        row("Шатсан эсэх", boolLabel(auction.burntStatus)),
        row("Хулгайлагдсан эсэх", boolLabel(auction.stolenStatus)),
        ...(Array.isArray(auction.conditions)
          ? auction.conditions.map((c, idx) =>
              row(
                `Гэмтэл ${idx + 1}`,
                [c.componentDescription, c.conditionDescription, c.conditionState].filter(Boolean).join(" — "),
              ),
            )
          : []),
      ].filter(Boolean),
    },
    {
      title: "Дуудлагын мэдээлэл",
      rows: [
        row("Борлуулах арга", auction.buyMethod),
        row("Дуудлагын нэр", auction.saleName),
        row("Дуудлагын дугаар", auction.saleNumber),
        row("Лот дугаар", auction.lotNumber),
        row("Төлөв", auction.saleStatus),
        row("Эхлэх хугацаа", formatDateTimeAu(auction.saleStartDateTime, auction.saleTimezone)),
        row("Дуусах хугацаа", formatDateTimeAu(auction.localLotEndTime || auction.saleEndDateTime || auction.productBidEnd, auction.saleTimezone)),
        row("Байршил", auction.location),
        row("Хаяг", auction.address),
        row("Утас", auction.phone),
        row("Нийлүүлэгч (Vendor)", auction.vendorName),
        row("GST төлөв", auction.gstStatus),
        row("Ажиглагчийн тоо", auction.watchListCount > 0 ? auction.watchListCount : ""),
      ].filter(Boolean),
    },
  ].filter((g) => g.rows.length > 0);

  return { metrics, groups };
}

function toCarRecord(item, card, asset) {
  const stockNumber = String(asset?.assetNumber || item.externalId);
  const slug = `pickles-${stockNumber}`;
  const year = Number(asset?.year || item.year) || new Date().getFullYear();
  const make = asset?.make || item.make || "Pickles";
  const model = asset?.model || item.model || "";
  const odometer = Number(asset?.odometerReading ?? item.odometer) || 0;

  const name =
    card?.cardTitle ||
    `${year} ${make} ${model}`.trim() ||
    item.title ||
    `Pickles #${stockNumber}`;

  const priceAud =
    item.buyNowPriceAud > 0
      ? item.buyNowPriceAud
      : item.highestBidAud > 0
        ? item.highestBidAud
        : item.listPriceAud;
  const price = audToMnt(priceAud);

  const sourceUrl = card?.sourcePath
    ? `${PICKLES_BASE_URL}${card.sourcePath}`
    : `${PICKLES_BASE_URL}/used/details/cars/${slugify(name)}/${stockNumber}`;

  const loc = asset?.assetLocation || {};
  const locationParts = [
    loc.suburbName && loc.city && loc.suburbName !== loc.city
      ? `${loc.suburbName}, ${loc.city}`
      : loc.suburbName || loc.city,
    loc.state || item.registrationJurisdiction,
  ].filter(Boolean);
  const locationLabel =
    locationParts.length > 0
      ? locationParts.join(", ")
      : [card?.location, item.registrationJurisdiction].filter(Boolean).join(" · ");

  const address = [loc.addressLine1, loc.addressLine2, loc.suburbName, loc.state, loc.postcode]
    .filter(Boolean)
    .join(", ");

  const sale = asset?.sale || {};
  const productBidEnd = asset?.lotEndTime || asset?.localLotEndTime || sale.endDateTime || item.productBidEnd;
  const bidEnd = formatDateAu(productBidEnd);

  const conditions = Array.isArray(asset?.conditions)
    ? asset.conditions
        .filter((c) => c && c.isVisibleToPublic !== false)
        .map((c) => ({
          conditionType: c.conditionType || "",
          conditionState: c.conditionState || "",
          conditionDescription: (c.conditionDescription || "").trim(),
          componentDescription: (c.componentDescription || "").trim(),
          conditionLocation: c.conditionLocation || "",
          rectificationCost: Number(c.rectificationCost) || 0,
        }))
    : [];

  const incidentTypes = Array.isArray(asset?.incidentTypes) ? asset.incidentTypes : [];
  const wovrStatus = asset?.wovrStatus || item.wovr || "";
  const buyMethod = asset?.buyMethod || sale.buyMethod || item.buyMethod || DEFAULT_BUY_METHOD;

  const listThumbnail = normalizeImageUrl(card?.image || item.imageUrl);
  const galleryItems = buildDetailGallery(asset, listThumbnail);
  const gallery = galleryItems.map((g) => g.image);
  const detailPrimary =
    gallery[0] ||
    upgradePicklesImageUrl(listThumbnail) ||
    `${PICKLES_BASE_URL}/used/static/images/default-pickles.webp`;
  /** Inventory cards: prefer search-page thumbnail (hotlinks more reliably than detail transform). */
  const primaryImage = listThumbnail || detailPrimary;

  const fuelTypeRaw = asset?.fuelType || item.fuelTypeRaw || "";
  const driveType = asset?.driveType || item.driveType || "";
  const bodyType = asset?.bodyType || item.body || "";
  const transmission = asset?.transmission || item.transmission || "";
  const colour = asset?.primaryColour || asset?.manufacturerColour || item.colour || "—";
  const seats = Math.round(Number(asset?.noOfSeats || item.seats)) || 5;
  const horsePower = Number(asset?.horsePower) || 0;
  const powerKw = Math.round(
    Number(item.power) ||
      (horsePower > 0 ? horsePower * 0.7457 : 0),
  );

  const auction = {
    stockNumber,
    buyMethod,
    salvageStatus: asset?.salvageStatus ?? true,
    wovrStatus,
    incidentTypes,
    conditions,
    model,
    series: asset?.series || item.series || "",
    subSeries: asset?.subSeries || "",
    seriesModelyear: asset?.seriesModelyear || item.seriesModelYear || "",
    badge: item.badge || "",
    odometer,
    odometerUnit: asset?.odometerUnit || "km",
    bodyType,
    transmission,
    noOfGears: asset?.noOfGears ?? null,
    driveType,
    fuelType: fuelTypeRaw,
    fuelSystem: asset?.fuelSystem || "",
    fuelEconomy: asset?.fuelEconomy ?? null,
    engineCapacity: asset?.engineCapacity ?? item.engineCapacityInLitres ?? null,
    engineCapacityUnit: asset?.engineCapacityUnit || (item.engineCapacityInLitres ? "Ltr" : ""),
    engineType: asset?.engineType || "",
    numberOfCylinders: asset?.numberOfCylinders ?? (item.cylinders || null),
    noOfDoors: asset?.noOfDoors ?? (item.doors || null),
    noOfSeats: asset?.noOfSeats ?? (item.seats || null),
    horsePower,
    maxPowerRPM: asset?.maxPowerRPM ?? null,
    primaryColour: colour,
    manufacturerColour: asset?.manufacturerColour || "",
    vin: asset?.vin || item.vin || "",
    chassisNumber: asset?.chassisNumber || "",
    registrationNumber: asset?.registrationNumber || item.registrationNumber || "",
    registrationExpiryDate: asset?.registrationExpiryDate || null,
    state: loc.state || item.registrationJurisdiction || "",
    plates: asset?.plates ?? null,
    sellingPlatesStatus: asset?.sellingPlatesStatus || "",
    buildDate: asset?.buildDate || "",
    complianceDate: asset?.complianceDate || "",
    compliancePlateStatus: asset?.compliancePlateStatus ?? null,
    hasKeys: asset?.hasKeys ?? item.hasKeys ?? null,
    hasSpareKeys: asset?.hasSpareKeys ?? item.spareKeys ?? null,
    ownersManual: asset?.ownersManual ?? null,
    serviceBooks: asset?.serviceBooks ?? null,
    doesEngineStarts: asset?.doesEngineStarts ?? null,
    driveable: asset?.driveable ?? null,
    burntStatus: asset?.burntStatus ?? null,
    stolenStatus: asset?.stolenStatus ?? null,
    gstStatus: asset?.gstStatus || "",
    vendorName: asset?.vendorName || item.vendorName || "",
    businessUnit: asset?.businessUnit || sale.businessUnitName || "",
    location: locationLabel,
    address,
    phone: loc.phoneNumber || "",
    saleEventId: sale.saleEventId || "",
    saleName: sale.name || "",
    saleNumber: sale.number ?? null,
    saleStatus: sale.status || "",
    saleStartDateTime: sale.localStartDateTime || sale.startDateTime || null,
    saleEndDateTime: sale.localEndDateTime || sale.endDateTime || productBidEnd || null,
    saleTimezone: sale.ianaName || sale.saleEndTimezone || "Australia/Sydney",
    localLotEndTime: asset?.localLotEndTime || sale.localEndDateTime || null,
    lotNumber: asset?.lotNumber || null,
    productBidEnd,
    feesPageURL: sale.feesPageURL ? `${PICKLES_BASE_URL}${sale.feesPageURL.trim()}` : "",
    watchListCount: Number(asset?.watchListCount) || 0,
    shortDescription: asset?.shortDescription || item.shortDescription || "",
    longDescription: asset?.longDescription || "",
    otherExtraNotes: Array.isArray(asset?.otherExtraNotes) ? asset.otherExtraNotes : [],
    importantBuyerInfo: Array.isArray(asset?.importantBuyerInfo) ? asset.importantBuyerInfo : [],
    fittedWithElements: Array.isArray(asset?.fittedWithElements) ? asset.fittedWithElements : [],
    optionalEquipment: Array.isArray(asset?.optionalEquipment) ? asset.optionalEquipment : [],
    buyNowPriceAud: item.buyNowPriceAud,
    listPriceAud: item.listPriceAud,
    highestBidAud: item.highestBidAud,
    minimumBidAud: item.minimumBidAud,
    itemLoB: asset?.itemLoB || item.itemLoB || "salvage",
    sourceUrl,
  };

  const highlights = [
    buyMethod ? `Pickles · ${buyMethod}` : "Pickles Live",
    wovrStatus || null,
    incidentTypes.length > 0 ? `Гэмтэл: ${incidentTypes.join(", ")}` : null,
    odometer ? `${odometer.toLocaleString("en-AU")} km` : null,
    locationLabel ? `Байршил: ${locationLabel}` : null,
    bidEnd ? `Дуусах: ${bidEnd}` : null,
    asset?.hasKeys === true ? "Түлхүүртэй" : asset?.hasKeys === false ? "Түлхүүргүй" : null,
    asset?.driveable === true ? "Явдаг" : asset?.driveable === false ? "Явдаггүй" : null,
  ].filter(Boolean);

  const description = [
    asset?.longDescription || item.redbookDescription || asset?.shortDescription || item.shortDescription || name,
    locationLabel ? `Located in ${locationLabel}.` : null,
    `Source: ${sourceUrl}`,
  ]
    .filter(Boolean)
    .join(" ");

  const carBase = {
    brand: make,
    year,
    type: mapBodyType(bodyType, item.vFactsClass, asset?.shortDescription || item.shortDescription),
    fuelType: mapFuelType(fuelTypeRaw),
    drivetrain: mapDrivetrain(driveType),
    powerKw,
    seats,
    color: colour,
  };

  const specs = buildSpecsFromAuction(auction, carBase);

  const bodyParts = [wovrStatus, bodyType || item.redbookDescription, buyMethod].filter(Boolean);
  const bodyLabel = bodyParts.slice(0, 2).join(" · ") || "Pickles Live Salvage";

  return {
    slug,
    name,
    brand: make,
    year: Math.round(year),
    price: Math.round(price),
    type: carBase.type,
    fuelType: carBase.fuelType,
    drivetrain: carBase.drivetrain,
    rangeKm: 0,
    rangeLabel: odometer ? `${odometer.toLocaleString("en-AU")} km` : undefined,
    powerKw,
    acceleration: "—",
    seats,
    color: colour,
    status: "auction",
    badge: "Дуудлага",
    badgeColor: "amber",
    eta: bidEnd || undefined,
    highlights,
    description,
    image: primaryImage,
    gallery,
    bodyLabel,
    featured: false,
    source: "pickles",
    sourceUrl,
    externalId: stockNumber,
    tabs: {
      overview: {
        visible: true,
        label: "Ерөнхий",
        title: name,
        subtitle: bodyLabel,
        heading: name,
        heroLine: [wovrStatus, locationLabel].filter(Boolean).join(" · "),
        heroText: sale.name || "Pickles Australia Live Salvage Auction",
      },
      design: { visible: false, label: "Дизайн", title: "", subtitle: "", features: [] },
      interior: { visible: false, label: "Интерьер", title: "", subtitle: "", heroImage: "", features: [], details: [] },
      technology: { visible: false, label: "Технологи", title: "", subtitle: "", heading: "", body: "", highlights: [] },
      specs: {
        visible: true,
        label: "Үзүүлэлт",
        title: `${name} — Бүрэн үзүүлэлт`,
        subtitle: `Stock #${stockNumber}${auction.vin ? ` · VIN: ${auction.vin}` : ""}`,
        intro: sale.name ? `${sale.name}${bidEnd ? ` · ${bidEnd}` : ""}` : "",
        metrics: specs.metrics,
        groups: specs.groups,
      },
      gallery: {
        visible: true,
        label: `Зураг (${galleryItems.length})`,
        title: `${name} — Зургийн цомог`,
        subtitle: `Нийт ${galleryItems.length} зураг`,
        items: galleryItems,
      },
      auction,
    },
  };
}

async function fetchWithRetry(url, headers, retries = 2, timeoutMs = 20000) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.text();
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

async function fetchPicklesPage(page = 1, options = {}) {
  const url = buildSearchUrl({ page, ...options });
  const [html, rsc] = await Promise.all([
    fetchWithRetry(url, { "User-Agent": USER_AGENT, Accept: "text/html" }),
    fetchWithRetry(url, { "User-Agent": USER_AGENT, Accept: "text/x-component", RSC: "1" }),
  ]);
  return { html, rsc, url, totalResults: extractTotalResults(html) };
}

async function fetchPicklesDetail(sourceUrl) {
  const rsc = await fetchWithRetry(
    sourceUrl,
    { "User-Agent": USER_AGENT, Accept: "text/x-component", RSC: "1" },
    2,
    20000,
  );
  return extractAssetFromDetailRsc(rsc);
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

async function crawlPickles({
  limit = 0,
  pages = 0,
  buyMethod = DEFAULT_BUY_METHOD,
  minYear = DEFAULT_MIN_YEAR,
  maxOdometer = DEFAULT_MAX_ODOMETER,
  makes = DEFAULT_PICKLES_MAKES,
  fetchDetails = true,
  searchConcurrency = 4,
  detailConcurrency = 8,
  onProgress,
} = {}) {
  const wantedMakes =
    Array.isArray(makes) && makes.length > 0
      ? new Set(makes.map((m) => String(m).trim().toLowerCase()))
      : null;

  const first = await fetchPicklesPage(1, { buyMethod, minYear, maxOdometer });
  const totalResults = first.totalResults;
  const detectedPages = totalResults > 0 ? Math.ceil(totalResults / 30) : 1;
  const totalPages = pages > 0 ? Math.min(pages, detectedPages) : detectedPages;

  if (onProgress) {
    onProgress(`Search page 1/${totalPages} fetched (total matching Pickles filter: ${totalResults})`);
  }

  const pageResults = [first];
  if (totalPages > 1) {
    const pageNumbers = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
    const rest = await runPool(pageNumbers, searchConcurrency, async (pageNum) => {
      const data = await fetchPicklesPage(pageNum, { buyMethod, minYear, maxOdometer });
      if (onProgress && (pageNum % 5 === 0 || pageNum === totalPages)) {
        onProgress(`Search pages fetched up to ${pageNum}/${totalPages}`);
      }
      return data;
    });
    pageResults.push(...rest);
  }

  const rawByStock = new Map();
  for (const pageData of pageResults) {
    const cards = extractCardsFromHtml(pageData.html);
    const items = extractItemsFromRsc(pageData.rsc);
    for (const item of items) {
      if (rawByStock.has(item.externalId)) continue;
      if (minYear && item.year && item.year < minYear) continue;
      if (maxOdometer && item.odometer > maxOdometer) continue;
      if (wantedMakes && !wantedMakes.has(String(item.make || "").trim().toLowerCase())) {
        continue;
      }
      const card = cards.get(item.externalId);
      rawByStock.set(item.externalId, { item, card });
    }
  }

  let entries = [...rawByStock.values()];
  if (limit > 0) {
    entries = entries.slice(0, limit);
  }

  if (onProgress) {
    onProgress(`Matched ${entries.length} cars after make/year/odometer filters (from ${rawByStock.size} unique matches)`);
  }

  let detailsOk = 0;
  let detailsFailed = 0;

  const records = fetchDetails
    ? await runPool(entries, detailConcurrency, async ({ item, card }, idx) => {
        const sourceUrl = card?.sourcePath
          ? `${PICKLES_BASE_URL}${card.sourcePath}`
          : `${PICKLES_BASE_URL}/used/details/cars/${slugify(`${item.year} ${item.make} ${item.model}`)}/${item.externalId}`;
        let asset = null;
        try {
          asset = await fetchPicklesDetail(sourceUrl);
          if (asset) detailsOk += 1;
          else detailsFailed += 1;
        } catch {
          detailsFailed += 1;
        }
        if (onProgress && ((idx + 1) % 50 === 0 || idx + 1 === entries.length)) {
          onProgress(
            `Details fetched ${idx + 1}/${entries.length} (ok=${detailsOk}, fallback=${detailsFailed})`,
          );
        }
        return toCarRecord(item, card, asset);
      })
    : entries.map(({ item, card }) => toCarRecord(item, card, null));

  return {
    records,
    meta: {
      totalResults,
      totalPages,
      matchedCount: entries.length,
      detailsOk,
      detailsFailed,
    },
  };
}

module.exports = {
  PICKLES_BASE_URL,
  PICKLES_SEARCH_URL,
  DEFAULT_BUY_METHOD,
  DEFAULT_MIN_YEAR,
  DEFAULT_MAX_ODOMETER,
  DEFAULT_PICKLES_MAKES,
  buildSearchUrl,
  crawlPickles,
  extractCardsFromHtml,
  extractItemsFromRsc,
  extractAssetFromDetailRsc,
  fetchPicklesDetail,
  toCarRecord,
  slugify,
};
