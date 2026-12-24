const defaultHeader = {
  brand: "AUTOBRIDGE",
  tagline: "GLOBAL AUTO AUCTIONS",
  links: [
    { label: "Нүүр", href: "/" },
    { label: "Машинууд", href: "/inventory" },
    { label: "Брэндүүд", href: "/brands" },
    { label: "Бидний тухай", href: "/about" },
    { label: "Үйлчилгээ", href: "/services" },
  ],
  ctaLabel: "Холбоо барих",
  ctaHref: "/contact",
  showSearch: true,
  langPrimary: "MN",
  langSecondary: "EN",
};

const defaultFooter = {
  brand: "AUTOBRIDGE",
  tagline: "GLOBAL AUTO AUCTIONS",
  description: "Илүү цэвэр, илүү ухаалаг, илүү сайн ирээдүй.",
  columns: [
    {
      links: [
        { label: "Нүүр", href: "/" },
        { label: "Машинууд", href: "/inventory" },
        { label: "Брэндүүд", href: "/brands" },
      ],
    },
    {
      links: [
        { label: "Бидний тухай", href: "/about" },
        { label: "Үйлчилгээ", href: "/services" },
        { label: "Холбоо барих", href: "/contact" },
      ],
    },
  ],
  phone: "+976 7777 8688",
  email: "info@autobridge.mn",
  address: "Улаанбаатар, Монгол",
  socials: [
    { name: "Facebook", href: "#" },
    { name: "Instagram", href: "#" },
    { name: "YouTube", href: "#" },
    { name: "TikTok", href: "#" },
    { name: "WeChat", href: "#" },
  ],
  slogan: ["CLEAN", "SMART", "TOGETHER"],
  copyright: "© 2025 AUTOBRIDGE. Бүх эрх хуулиар хамгаалагдсан.",
  legal: [
    { label: "Нууцлалын бодлого", href: "/about" },
    { label: "Үйлчилгээний нөхцөл", href: "/about" },
  ],
};

const defaultPages = [
  {
    slug: "home",
    title: "Нүүр",
    sections: [
      {
        id: "home-search",
        type: "vehicleSearch",
        visible: true,
      },
      {
        id: "home-features",
        type: "features",
        visible: true,
        items: [
          { icon: "globe", title: "Pickles дуудлага", desc: "Шинэчлэгдсэн каталог, бодит зураг" },
          { icon: "shield", title: "Импортын дэмжлэг", desc: "Тээвэр, гааль, бичиг баримт" },
          { icon: "car", title: "Өргөн сонголт", desc: "2015+ он, 200,000 км хүртэл" },
          { icon: "users", title: "Зөвлөх баг", desc: "Захиалгаас хүргэлт хүртэл" },
        ],
      },
      {
        id: "home-cars",
        type: "featuredCars",
        visible: true,
        eyebrow: "Сүүлийн дуудлага",
        title: "Онцлох машинууд",
        ctaLabel: "Бүх дуудлага",
        ctaHref: "/inventory",
      },
      {
        id: "home-split",
        type: "splitCta",
        visible: true,
        leftImage: "/cta-scenic.jpg",
        leftTitle: "Аялал илүү ихийг\nболомжтой болгодог",
        leftText: "Илүү цэвэр орчин. Илүү ухаалаг амьдрал.\nИлүү хөлийн ирээдүй.",
        leftLabel: "Бидний тухай",
        leftHref: "/about",
        rightEyebrow: "AUTOBRIDGE",
        rightTitle: "Зүгээр нэг машин биш,\nилүү сайн ирээдүйн төлөө",
        rightText:
          "AUTOBRIDGE нь дэлхийн шилдэг автомашинуудыг Монголын хэрэглэгчдэд хүргэх зорилготой. Бид чанар, технологи, тогтвортой хөгжлийг эрхэмлэн, таны итгэлтэй түнш байна.",
        rightLabel: "Илүү ихийг мэдэх",
        rightHref: "/contact",
        cards: [
          { title: "Шилдэг сонголт", desc: "Албан ёсны ие угсалт" },
          { title: "Мэргэжлийн баг", desc: "Туршлагатай зөвлөгөө" },
          { title: "Таны сэтгэл ханамж", desc: "Бидний хамгийн чухал үнэ цэнэ" },
        ],
      },
    ],
  },
  {
    slug: "inventory",
    title: "Машинууд",
    sections: [
      {
        id: "inv-hero",
        type: "pageHero",
        visible: true,
        image: "/hero-bg.jpg",
        title: "Машинууд",
        subtitle: "Илүү цэвэр, илүү ухаалаг, илүү сайн ирээдүй",
        description: "",
        slogan: ["CLEAN", "SMART", "TOGETHER"],
      },
      { id: "inv-list", type: "widget", visible: true, widget: "inventory" },
    ],
  },
  {
    slug: "brands",
    title: "Брэндүүд",
    sections: [
      {
        id: "brands-hero",
        type: "pageHero",
        visible: true,
        image: "/hero-bg.jpg",
        title: "Брэндүүд",
        subtitle: "Дэлхийн шилдэг автомашин брэндүүд",
        description: "Toyota, BYD, Tesla, Zeekr, XPeng, AITO болон бусад.",
        slogan: ["CLEAN", "SMART", "TOGETHER"],
      },
      {
        id: "brands-grid",
        type: "brandCards",
        visible: true,
        items: [
          { name: "Toyota", count: "6 загвар", image: "/car-toyota-bz3x.jpg", href: "/inventory?brand=Toyota" },
          { name: "BYD", count: "5 загвар", image: "/car-byd-sealion7.jpg", href: "/inventory?brand=BYD" },
          { name: "Tesla", count: "3 загвар", image: "/car-tesla-modely.jpg", href: "/inventory?brand=Tesla" },
          { name: "Zeekr", count: "4 загвар", image: "/car-zeekr-7x.jpg", href: "/inventory?brand=Zeekr" },
          { name: "XPeng", count: "3 загвар", image: "/car-tesla-modely.jpg", href: "/inventory?brand=XPeng" },
          { name: "AITO", count: "2 загвар", image: "/car-byd-sealion7.jpg", href: "/inventory?brand=AITO" },
        ],
      },
    ],
  },
  {
    slug: "about",
    title: "Бидний тухай",
    sections: [
      {
        id: "about-hero",
        type: "pageHero",
        visible: true,
        variant: "cinema",
        image: "/about-hero.jpg",
        title: "Бидний тухай",
        subtitle: "Илүү цэвэр, илүү ухаалаг, илүү сайн ирээдүй",
        description:
          "AUTOBRIDGE нь дэлхийн шилдэг автомашинуудыг Монголын хэрэглэгчдэд хүргэж, цэвэр, ухаалаг, найдвартай ирээдүйг хамтдаа бүтээнэ.",
        slogan: ["CLEAN", "SMART", "TOGETHER"],
      },
      {
        id: "about-stats",
        type: "stats",
        visible: true,
        variant: "dark",
        items: [
          { icon: "car", value: "500+", label: "Борлуулсан автомашин" },
          { icon: "users", value: "1,000+", label: "Ханамжтай хэрэглэгч" },
          { icon: "globe", value: "10+", label: "Албан ёсны брэнд" },
          { icon: "shield", value: "99%", label: "Хэрэглэгчийн сэтгэл ханамж" },
        ],
      },
      {
        id: "about-story",
        type: "storySplit",
        visible: true,
        image: "/about-story.jpg",
        overlay: "A CLEANER\nGREENER\nBRIGHTER\nMONGOLIA",
        eyebrow: "OUR STORY",
        title: "Илүү сайн ирээдүйн төлөө",
        body: "AUTOBRIDGE нь 2024 онд Монголын автомашины зах зээлд орж, дэлхийн шилдэг бренд, технологийг албан ёсоор хүргэж эхэлсэн. Бид чанар, ил тод байдал, борлуулалтын дараах үйлчилгээг эрхэмлэн, хэрэглэгч бүрийн итгэлтэй түнш байна.",
        ctaLabel: "Бидний үнэ цэнэ",
        ctaHref: "#values",
      },
      {
        id: "about-values",
        type: "valueGrid",
        visible: true,
        eyebrow: "БИДНИЙ ҮНЭ ЦЭНЭ",
        items: [
          { icon: "leaf", title: "Тогтвортой ирээдүй", desc: "Цэвэр эрчим хүч, ногоон технологиор илүү сайн ирээдүйг бүтээнэ." },
          { icon: "handshake", title: "Хариуцлагатай үйлчилгээ", desc: "Хэрэглэгчийн сэтгэл ханамж бол бидний хамгийн чухал үнэ цэнэ." },
          { icon: "eye", title: "Ил тод, найдвартай", desc: "Шударга нөхцөл, нээлттэй хамтын ажиллагааг эрхэмлэнэ." },
          { icon: "cog", title: "Мэргэжлийн баг", desc: "Туршлагатай зөвлөгөө, чин сэтгэлийн үйлчилгээг хүргэнэ." },
        ],
      },
      {
        id: "about-timeline",
        type: "timeline",
        visible: true,
        eyebrow: "БИДНИЙ ХӨГЖЛИЙН ЗАМНАЛ",
        items: [
          { year: "2024", text: "AUTOBRIDGE байгуулагдаж, Монголд үйл ажиллагаагаа эхлүүлсэн." },
          { year: "2025", text: "Шинэ загварууд нэмэгдэж, үйлчилгээний хүрээ өргөжсөн." },
          { year: "2026", text: "Үйлчилгээний төв нээж, сүлжээгээ тэлсэн." },
          { year: "2027", text: "Албан ёсны брендүүдийн тоог нэмэгдүүлсэн." },
          { year: "2030", text: "Монголын тэргүүлэгч авто дилер болох зорилт." },
        ],
      },
      {
        id: "about-team",
        type: "team",
        visible: true,
        eyebrow: "OUR TEAM",
        title: "Илүү том мөрөөдлийг хамтдаа бүтээнэ",
        body: "AUTOBRIDGE-гийн баг нь салбартаа туршлагатай, мэргэжлийн хамт олон. Бид таны сонголт, захиалга, үйлчилгээний бүх үе шатанд хамт байх болно.",
        ctaLabel: "Манай багтай танилцах",
        ctaHref: "/contact",
        photos: [
          { src: "/about-team-1.jpg", alt: "Багийн уулзалт" },
          { src: "/about-team-2.jpg", alt: "Шоурумын үйлчилгээ" },
          { src: "/about-team-3.jpg", alt: "Техникийн үзлэг" },
        ],
      },
    ],
  },
  {
    slug: "services",
    title: "Үйлчилгээ",
    sections: [
      {
        id: "svc-hero",
        type: "pageHero",
        visible: true,
        image: "/hero-bg.jpg",
        title: "Үйлчилгээ & Санхүүжилт",
        subtitle: "Уян хатан санхүүжилт, автолизинг, баталгаат засвар",
        description: "",
        slogan: ["CLEAN", "SMART", "TOGETHER"],
      },
      {
        id: "svc-features",
        type: "featureGrid",
        visible: true,
        items: [
          { title: "Бага урьдчилгаа", desc: "Таны боломжид нийцнэ" },
          { title: "Уян хатан нөхцөл", desc: "6 - 84 сарын хугацаа" },
          { title: "Шуурхай шийдвэр", desc: "1-3 ажлын өдөр" },
          { title: "Ил тод, найдвартай", desc: "Албан ёсны банк, ББСБ" },
        ],
      },
      { id: "svc-fin", type: "widget", visible: true, widget: "financing" },
    ],
  },
  {
    slug: "contact",
    title: "Холбоо барих",
    sections: [
      {
        id: "contact-hero",
        type: "pageHero",
        visible: true,
        image: "/hero-bg.jpg",
        title: "Холбоо барих",
        subtitle: "Таны илүү сайн ирээдүйн төлөө бид үргэлж таны дэргэд.",
        description:
          "Асуулт, санал, захиалга — бидэнтэй холбогдоход бэлэн. Манай баг танд хурдан, найдвартай хариу өгөх болно.",
        slogan: ["CLEAN", "SMART", "TOGETHER"],
      },
      { id: "contact-form", type: "widget", visible: true, widget: "contact" },
    ],
  },
];

module.exports = {
  defaultHeader,
  defaultFooter,
  defaultPages,
};
