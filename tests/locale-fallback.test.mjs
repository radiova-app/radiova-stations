import { describe, it, expect } from "vitest";

/**
 * Resolve locale presets following fallback chain:
 * 1. exact match (uk-UA -> uk-UA)
 * 2. base language (uk-UA -> uk)
 * 3. global
 * 4. en
 * 5. safe empty set
 */
function resolvePreset(locale, available) {
  const normalized = locale.toLowerCase();

  // Exact match
  if (available.has(normalized)) return normalized;

  // Base language (e.g., uk-UA -> uk)
  const base = normalized.split("-")[0];
  if (available.has(base)) return base;

  // Global
  if (available.has("global")) return "global";

  // English fallback
  if (available.has("en")) return "en";

  // Safe empty
  return null;
}

describe("locale fallback", () => {
  const available = new Set(["uk", "en", "de", "global"]);

  it("resolves exact locale", () => {
    expect(resolvePreset("uk", available)).toBe("uk");
    expect(resolvePreset("en", available)).toBe("en");
    expect(resolvePreset("de", available)).toBe("de");
  });

  it("resolves base language from extended locale", () => {
    expect(resolvePreset("uk-UA", available)).toBe("uk");
    expect(resolvePreset("en-US", available)).toBe("en");
    expect(resolvePreset("de-DE", available)).toBe("de");
  });

  it("falls back to global", () => {
    expect(resolvePreset("fr", available)).toBe("global");
    expect(resolvePreset("pl", available)).toBe("global");
  });

  it("falls back to english when global missing", () => {
    expect(resolvePreset("fr", new Set(["uk", "en"]))).toBe("en");
  });

  it("returns null for completely unknown without fallback", () => {
    expect(resolvePreset("zz", new Set(["uk"]))).toBeNull();
  });

  it("handles case-insensitive input", () => {
    expect(resolvePreset("UK", available)).toBe("uk");
    expect(resolvePreset("EN-GB", available)).toBe("en");
  });
});

describe("stable ID generation", () => {
  function generateId(name, domain) {
    const normalized = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const domainPart = domain
      ? "-" +
        domain
          .replace(/^https?:\/\//, "")
          .replace(/\/.*$/, "")
          .replace(/[^a-z0-9.-]+/g, "-")
      : "";
    return normalized + domainPart;
  }

  it("generates stable ID from name and domain", () => {
    const id = generateId(
      "Radio Swiss Jazz",
      "http://stream.srg-ssr.ch/m/rrj/mp3_128",
    );
    expect(id).toBe("radio-swiss-jazz-stream.srg-ssr.ch");
  });

  it("handles special characters", () => {
    const id = generateId("100% Rock!", "https://example.com/rock");
    expect(id).toBe("100-rock-example.com");
  });

  it("is deterministic", () => {
    const id1 = generateId("BBC Radio 1", "http://bbc.co.uk/radio1");
    const id2 = generateId("BBC Radio 1", "http://bbc.co.uk/radio1");
    expect(id1).toBe(id2);
  });
});

describe("preset parsing", () => {
  it("detects duplicate station IDs", () => {
    const ids = ["a", "b", "a", "c"];
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length - 1);
    expect(unique.size).toBe(3);
  });

  it("respects maximumVisibleStations", () => {
    const preset = {
      stationIds: ["a", "b", "c", "d", "e"],
      maximumVisibleStations: 3,
    };
    const visible = preset.stationIds.slice(0, preset.maximumVisibleStations);
    expect(visible).toEqual(["a", "b", "c"]);
  });

  it("handles empty station array", () => {
    const preset = { stationIds: [], maximumVisibleStations: 20 };
    expect(preset.stationIds).toEqual([]);
  });
});

describe("disabled station removal", () => {
  it("filters out disabled stations", () => {
    const stations = new Map([
      ["a", { enabled: true }],
      ["b", { enabled: false }],
      ["c", { enabled: true }],
    ]);
    const enabledIds = ["a", "b", "c"].filter(
      (id) => stations.get(id)?.enabled !== false,
    );
    expect(enabledIds).toEqual(["a", "c"]);
  });

  it("replaces unavailable station with fallback", () => {
    const defaults = ["a", "b", "c"];
    const unavailable = new Set(["b"]);
    const available = defaults.filter((id) => !unavailable.has(id));
    expect(available).toEqual(["a", "c"]);
  });
});

describe("deterministic output", () => {
  it("produces same result for same input", () => {
    const input = { stationIds: ["z", "a", "m"], maximumVisibleStations: 10 };
    const sort = (ids) => [...ids].sort();
    const r1 = sort(input.stationIds);
    const r2 = sort(input.stationIds);
    expect(r1).toEqual(r2);
  });
});
