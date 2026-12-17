const key = "akinator_decisions_version";

export function readDecisionsVersion() {
  try {
    const value = localStorage.getItem(key);
    return value === "1" || value === "2" ? value : undefined;
  } catch {
    return undefined;
  }
}

export function saveDecisionsVersion(value: "1" | "2") {
  localStorage.setItem(key, value);
}
