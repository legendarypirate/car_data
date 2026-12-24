const { SiteChrome } = require("../models/SiteChrome");
const { CmsPage } = require("../models/CmsPage");
const { defaultHeader, defaultFooter, defaultPages } = require("../data/cmsDefaults");

function rebrandString(value) {
  if (typeof value !== "string") return value;
  return value
    .replace(/NDA AUTO/gi, "AusCars")
    .replace(/AUTOBRIDGE/gi, "AusCars")
    .replace(/AutoBridge/gi, "AusCars")
    .replace(/autobridge/gi, "auscars")
    .replace(/info@ndaauto\.mn/gi, "info@auscars.mn");
}

function rebrandDeep(value) {
  if (typeof value === "string") return rebrandString(value);
  if (Array.isArray(value)) return value.map(rebrandDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, rebrandDeep(entry)]),
    );
  }
  return value;
}

async function migrateStoredBrandNames() {
  const chrome = await SiteChrome.findByPk(1);
  if (chrome) {
    const header = rebrandDeep(chrome.header);
    const footer = rebrandDeep(chrome.footer);
    const changed =
      JSON.stringify(header) !== JSON.stringify(chrome.header) ||
      JSON.stringify(footer) !== JSON.stringify(chrome.footer);
    if (changed) {
      await chrome.update({
        header: {
          ...header,
          brand: header.brand || defaultHeader.brand,
          tagline: header.tagline || defaultHeader.tagline,
        },
        footer: {
          ...footer,
          brand: footer.brand || defaultFooter.brand,
          tagline: footer.tagline || defaultFooter.tagline,
          copyright: footer.copyright || defaultFooter.copyright,
          phone: /7777|8888/.test(String(footer.phone || ""))
            ? defaultFooter.phone
            : footer.phone || defaultFooter.phone,
          phone2: footer.phone2 || defaultFooter.phone2,
        },
      });
    }
  }

  const pages = await CmsPage.findAll();
  for (const page of pages) {
    const nextSections = rebrandDeep(page.sections);
    const nextTitle = rebrandString(page.title);
    if (
      JSON.stringify(nextSections) !== JSON.stringify(page.sections) ||
      nextTitle !== page.title
    ) {
      await page.update({ sections: nextSections, title: nextTitle });
    }
  }
}

function migrateHomeSections(sections) {
  if (!Array.isArray(sections)) return sections;
  const searchBlock = { id: "home-search", type: "vehicleSearch", visible: true };
  const cleaned = [];
  let searchSection = null;

  for (const section of sections) {
    if (section?.type === "brandRow") continue;
    if (section?.type === "vehicleSearch") {
      if (!searchSection) searchSection = { ...section, visible: true };
      continue;
    }
    if (section?.type === "hero") continue;
    cleaned.push(section);
  }

  if (!searchSection) searchSection = searchBlock;
  return [searchSection, ...cleaned];
}

async function migrateHomeSearchWidget() {
  const home = await CmsPage.findOne({ where: { slug: "home" } });
  if (!home) return;
  const nextSections = migrateHomeSections(home.sections);
  if (JSON.stringify(nextSections) !== JSON.stringify(home.sections)) {
    await home.update({ sections: nextSections });
  }
}

async function ensureCms() {
  const chromeCount = await SiteChrome.count();
  if (chromeCount === 0) {
    await SiteChrome.create({
      id: 1,
      header: defaultHeader,
      footer: defaultFooter,
    });
  }

  const pageCount = await CmsPage.count();
  if (pageCount === 0) {
    await CmsPage.bulkCreate(defaultPages);
  }

  await migrateStoredBrandNames();
  await migrateHomeSearchWidget();
}

async function resetCmsDefaults() {
  await SiteChrome.destroy({ where: {} });
  await CmsPage.destroy({ where: {} });
  await SiteChrome.create({
    id: 1,
    header: defaultHeader,
    footer: defaultFooter,
  });
  await CmsPage.bulkCreate(defaultPages);
}

module.exports = { ensureCms, resetCmsDefaults, migrateStoredBrandNames };