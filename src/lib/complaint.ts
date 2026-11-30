export type Language = "hi" | "en";

export type ComplaintCategory =
  | "water"
  | "roads"
  | "garbage"
  | "streetlights"
  | "drainage"
  | "other";

export interface ComplaintDraft {
  category: ComplaintCategory;
  location: string | null;
  language: Language;
  text: string;
}

const categoryTerms: Record<Exclude<ComplaintCategory, "other">, string[]> = {
  water: ["water", "paani", "pani", "jal", "tap", "पानी", "जल", "नल"],
  roads: ["road", "pothole", "sadak", "gaddha", "सड़क", "गड्ढा"],
  garbage: ["garbage", "kooda", "kachra", "कचरा", "कूड़ा", "गंदगी", "safai"],
  streetlights: [
    "streetlight",
    "street light",
    "street lights",
    "lamp",
    "bulb",
    "bijli",
    "बत्ती",
    "स्ट्रीट लाइट",
    "लाइट",
  ],
  drainage: ["drain", "drainage", "sewage", "nali", "naali", "नाली", "नाला", "सीवर"],
};

export function detectCategory(text: string): ComplaintCategory {
  const normalized = text.toLocaleLowerCase();
  const categories = Object.entries(categoryTerms) as [
    Exclude<ComplaintCategory, "other">,
    string[],
  ][];

  for (const [category, terms] of categories) {
    if (terms.some((term) => normalized.includes(term))) return category;
  }

  return "other";
}

export function extractLocation(text: string): string | null {
  const englishLocation = text.match(
    /\b(?:in|at|near|outside)\s+([A-Z][\p{L}'-]*(?:\s+[A-Z][\p{L}'-]*){0,2})/u,
  );
  if (englishLocation?.[1]) return englishLocation[1].trim();

  const hindiMarker = /(?:^|[\s,])(?:mein|me|में|पर)(?=[\s,.!?]|$)/iu.exec(text);
  if (!hindiMarker || hindiMarker.index === undefined) return null;

  const beforeMarker = text.slice(0, hindiMarker.index).trim();
  const words = beforeMarker.split(/\s+/u).filter(Boolean).slice(-3);
  const location = words.join(" ").replace(/^[,.;:!?]+|[,.;:!?]+$/gu, "");
  return location || null;
}

const categoryNames: Record<ComplaintCategory, { en: string; hi: string; subject: string }> = {
  water: { en: "Water Supply", hi: "पानी की आपूर्ति", subject: "Water Supply Complaint" },
  roads: { en: "Roads & Potholes", hi: "सड़क और गड्ढे", subject: "Road Repair Request" },
  garbage: { en: "Garbage & Cleanliness", hi: "कचरा और सफ़ाई", subject: "Cleanliness Request" },
  streetlights: { en: "Streetlights", hi: "स्ट्रीट लाइट", subject: "Streetlight Repair Request" },
  drainage: { en: "Drainage", hi: "नाली और जल निकासी", subject: "Drainage Repair Request" },
  other: { en: "Other civic issue", hi: "अन्य नागरिक समस्या", subject: "Civic Issue Report" },
};

const hindiSubjects: Record<ComplaintCategory, string> = {
  water: "पानी की आपूर्ति से जुड़ी शिकायत",
  roads: "सड़क की मरम्मत हेतु अनुरोध",
  garbage: "सफ़ाई हेतु अनुरोध",
  streetlights: "स्ट्रीट लाइट की मरम्मत हेतु अनुरोध",
  drainage: "नाली की सफ़ाई हेतु अनुरोध",
  other: "नागरिक समस्या के समाधान हेतु अनुरोध",
};

export function createComplaint(text: string, language: Language): ComplaintDraft {
  const description = text.trim();
  const category = detectCategory(description);
  const location = extractLocation(description);
  const name = categoryNames[category];

  const complaintText =
    language === "hi"
      ? [
          `विषय: ${hindiSubjects[category]}${location ? ` — ${location}` : ""}`,
          "",
          "आदरणीय महोदय/महोदया,",
          "",
          `मैं ${location ? `${location} में ` : ""}${name.hi} से जुड़ी समस्या आपके ध्यान में लाना चाहता/चाहती हूँ।`,
          "",
          `समस्या का विवरण: “${description}”`,
          "",
          "कृपया संबंधित स्थान का निरीक्षण कर आवश्यक कार्रवाई जल्द करने की कृपा करें।",
          "",
          "धन्यवाद।",
          "स्थानीय निवासी",
        ].join("\n")
      : [
          `Subject: ${name.subject}${location ? ` — ${location}` : ""}`,
          "",
          "Respected Sir/Madam,",
          "",
          `I would like to report a ${name.en.toLowerCase()} issue${location ? ` in ${location}` : ""}.`,
          "",
          `Problem description: “${description}”`,
          "",
          "Kindly arrange an inspection and take the necessary action as soon as possible.",
          "",
          "Thank you.",
          "A concerned resident",
        ].join("\n");

  return { category, location, language, text: complaintText };
}

export function getCategoryLabel(category: ComplaintCategory, language: Language): string {
  return categoryNames[category][language];
}