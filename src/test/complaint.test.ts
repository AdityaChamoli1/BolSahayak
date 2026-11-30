import { describe, expect, it } from "vitest";

import { createComplaint, detectCategory, extractLocation } from "@/lib/complaint";

describe("civic complaint preparation", () => {
  it("recognizes the six issue types described in the brief", () => {
    const examples = [
      ["पानी की supply बंद है", "water"],
      ["Rishikesh की सड़क पर pothole है", "roads"],
      ["कूड़ा जमा है", "garbage"],
      ["Rishikesh mein hamari gali ki street light pichle teen din se band hai", "streetlights"],
      ["नाली में sewage जमा है", "drainage"],
      ["park की बेंच टूटी है", "other"],
    ] as const;

    expect(examples.map(([text]) => detectCategory(text))).toEqual(
      examples.map(([, category]) => category),
    );
  });

  it("extracts the location from the sample streetlight complaint", () => {
    expect(
      extractLocation("Rishikesh mein hamari gali ki street light pichle teen din se band hai."),
    ).toBe("Rishikesh");
  });

  it("creates a Hindi draft with the location, reported words, and a polite request", () => {
    const draft = createComplaint(
      "Rishikesh mein hamari gali ki street light pichle teen din se band hai.",
      "hi",
    );

    expect(draft.category).toBe("streetlights");
    expect(draft.location).toBe("Rishikesh");
    expect(draft.text).toContain("स्ट्रीट लाइट की मरम्मत हेतु अनुरोध");
    expect(draft.text).toContain("Rishikesh");
    expect(draft.text).toContain("कृपया");
  });

  it("creates an English draft with the location and an action request", () => {
    const draft = createComplaint(
      "The streetlight in our lane in Rishikesh has been out for three days.",
      "en",
    );

    expect(draft.category).toBe("streetlights");
    expect(draft.location).toBe("Rishikesh");
    expect(draft.text).toContain("Subject: Streetlight Repair Request — Rishikesh");
    expect(draft.text).toContain("Kindly arrange an inspection");
  });
});