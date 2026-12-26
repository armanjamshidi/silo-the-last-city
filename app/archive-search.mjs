const titles = new Map(Object.entries({
  surface: "سطح زمین و حسگرها",
  "cleaning-facility": "مرکز پاک‌سازی",
  cafeteria: "کافه‌تریا و گالری حسگرها",
  "up-top": "بخش اداری طبقات بالا",
  judicial: "بخش قضایی",
  it: "فناوری اطلاعات",
  medical: "پزشکی و بخش نوزادان",
  mids: "طبقات میانی",
  farms: "مزارع",
  "life-support": "سامانه‌های پشتیبانی حیات",
  supply: "تدارکات",
  mechanical: "مکانیک",
  digger: "تالار دستگاه حفاری",
  gap: "شکاف",
  tunnel: "تونل دسترسی به الگوریتم",
  mines: "معادن",
  network: "شبکهٔ سیلوها",
}));

const aliases = new Map(Object.entries({
  surface: "سنسور بیرون",
  "cleaning-facility": "تمیزکاری کلینینگ",
  cafeteria: "غذاخوری کافه تریا",
  judicial: "دادگستری",
  it: "آی تی آی‌تی خزانه",
  medical: "درمانگاه بیمارستان",
  farms: "کشاورزی مزرعه",
  "life-support": "آب هوا تهویه",
  supply: "انبار",
  mechanical: "مکانیکال ژنراتور موتورخانه",
  digger: "حفار",
  mines: "معدن",
}));

export function persianTitle(zone) {
  return titles.get(zone.id) ?? zone.name;
}

function normalize(text) {
  return text.toLowerCase()
    .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\u064b-\u065f\u200cـ]/g, "")
    .replace(/\s+/g, " ").trim();
}

export function indexZone(zone) {
  const fields = [zone.name, zone.kicker, zone.code, zone.levels, zone.description,
    persianTitle(zone), aliases.get(zone.id) ?? "", ...zone.people,
    ...zone.details.flatMap(detail => [detail.name, detail.note])];
  // Only use displayed levels. Scene coordinates and archive codes can be speculative.
  const range = zone.group === "internal"
    ? zone.levels.match(/\bLevels? (\d+)(?:[–—-](\d+))?/i)
    : null;
  return {
    internal: zone.group === "internal",
    fields: fields.map(normalize),
    first: range ? Number(range[1]) : null,
    last: range ? Number(range[2] ?? range[1]) : null,
  };
}

export function archiveFilter(query) {
  const term = normalize(query);
  const floor = term.match(/^(?:(?:levels?|طبقه|طبقهی)\s*)?(\d+)$/);
  if (term === "it") return entry => entry.fields.includes("i.t.");
  if (floor) {
    const level = Number(floor[1]);
    return entry => entry.internal
      ? entry.first !== null && entry.first <= level && level <= entry.last
      : entry.fields.some(field => field.includes(term));
  }
  return entry => entry.fields.some(field => field.includes(term));
}
