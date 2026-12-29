import { compute } from "./math.mjs";
const $ = (id) => document.getElementById(id),
  pct = (x) => (100 * x).toFixed(2) + "%",
  fmt = (x) => Number(x).toFixed(4);
let data,
  current,
  setting = "C06",
  pair = 7,
  custom = false,
  timer = null,
  point = 0;
const motion = matchMedia("(prefers-reduced-motion: reduce)"),
  tabNotes = new Map(),
  noteKey = "contrast-ledger:note:v1";
let persistentNote = true;
function readNote() {
  if (tabNotes.has(noteKey)) return tabNotes.get(noteKey);
  try {
    return localStorage.getItem(noteKey);
  } catch {
    persistentNote = false;
    return null;
  }
}
function writeNote(value) {
  try {
    localStorage.setItem(noteKey, value);
    tabNotes.delete(noteKey);
    persistentNote = true;
    return true;
  } catch {
    tabNotes.set(noteKey, value);
    persistentNote = false;
    return false;
  }
}
function noteMessage() {
  const saved = readNote();
  $("note-status").textContent =
    saved === null
      ? persistentNote
        ? "No saved note yet."
        : "Browser storage is unavailable. Download a copy to keep your note."
      : persistentNote
        ? "Saved note loaded from this browser."
        : "Note kept in this tab until you reload or close it. Download a copy to keep it.";
}
function syncMotion() {
  if (motion.matches) stop();
  $("play").hidden = motion.matches;
}

async function digest(bytes) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Play geometry trace";
}
function choose() {
  stop();
  custom = false;
  point = 0;
  setting = $("setting").value;
  pair = Number($("coefficients").value);
  const s = data.cohort.settings.find((s) => s.id === setting),
    c = data.cohort.cases.filter((c) => c.setting === setting)[pair];
  current = compute(
    Number(c.base),
    Number(c.interaction),
    Number(s.base_se),
    Number(s.interaction_se),
    Number(s.correlation || 0),
  );
  for (const [id, key] of [
    ["base", "base"],
    ["interaction", "interaction"],
    ["se-base", "seBase"],
    ["se-interaction", "seInteraction"],
    ["rho", "rho"],
  ])
    $(id).value = current[key];
  render();
}
function render() {
  const c = current;
  $("mode").textContent = custom
    ? "User-entered mathematical scenario. Not part of the frozen 52-setting diagnostic."
    : `Authored ${setting}, coefficient pair ${pair + 1}/9. Default C06/pair8 obeys the helper’s independent-group covariance identity; it is still an authored illustration, not a fitted study estimate.`;
  const scale = Math.max(c.seBase, c.seInteraction) * 1.25,
    xy = (t) => [
      c.seBase * Math.cos(t),
      c.seInteraction *
        (c.rho * Math.cos(t) +
          Math.sqrt(Math.max(0, 1 - c.rho * c.rho)) * Math.sin(t)),
    ],
    plot = ([x, y]) => [230 + (150 * x) / scale, 190 - (150 * y) / scale];
  let pts = [];
  for (let i = 0; i <= 72; i++)
    pts.push(plot(xy((i * Math.PI) / 36)).join(","));
  const perturb = xy((point * Math.PI) / 36),
    at = plot(perturb);
  $("geometry").innerHTML =
    `<svg viewBox="0 0 460 370" role="img" aria-label="Unit covariance shape for base and interaction errors. Not observed data points or a 95 percent confidence region."><text x="24" y="24" fill="#1f3048" font-size="20">Coefficient-error geometry</text><line x1="40" x2="420" y1="190" y2="190" stroke="#8491a6"/><line x1="230" x2="230" y1="45" y2="335" stroke="#8491a6"/><polyline points="${pts.join(" ")}" fill="#e4ebf6" stroke="#315e9e" stroke-width="2"/><circle cx="${at[0]}" cy="${at[1]}" r="7" fill="#914328"/><text x="230" text-anchor="middle" y="356" fill="#4c5c73" font-size="20">Base coefficient error →</text><text x="24" y="55" fill="#4c5c73" font-size="20">Interaction error ↑</text></svg>`;
  $("geometry-value").textContent =
    `Geometry point ${point + 1}/72 · base error ${fmt(perturb[0])}, interaction error ${fmt(perturb[1])}, sum ${fmt(perturb[0] + perturb[1])}.`;
  const span =
      Math.max(
        Math.abs(c.fullLow),
        Math.abs(c.fullHigh),
        Math.abs(c.translatedLow),
        Math.abs(c.translatedHigh),
        0.1,
      ) * 1.15,
    x = (v) => 230 + (180 * v) / span;
  let v = `<svg viewBox="0 0 460 220" role="img" aria-label="Translated interaction interval ${fmt(c.translatedLow)} to ${fmt(c.translatedHigh)}; covariance-aware sum interval ${fmt(c.fullLow)} to ${fmt(c.fullHigh)}."><text x="24" y="24" fill="#1f3048" font-size="20">Same center, different uncertainty</text><line x1="230" x2="230" y1="42" y2="202" stroke="#8491a6" stroke-dasharray="4 4"/>`;
  for (const [title, lo, hi, y, color] of [
    [
      "Translated interaction",
      c.translatedLow,
      c.translatedHigh,
      88,
      "#914328",
    ],
    ["Covariance-aware sum", c.fullLow, c.fullHigh, 166, "#315e9e"],
  ])
    v += `<text x="24" y="${y - 24}" fill="${color}" font-size="20">${title}</text><line x1="${x(lo)}" x2="${x(hi)}" y1="${y}" y2="${y}" stroke="${color}" stroke-width="6"/><circle cx="${x(c.mean)}" cy="${y}" r="6" fill="#fafbff" stroke="${color}" stroke-width="2"/>`;
  $("intervals").innerHTML = v + "</svg>";
  $("numbers").innerHTML =
    `<table><caption>Coefficient and interval values</caption><thead><tr><th scope="col">Calculation</th><th scope="col">Lower</th><th scope="col">Upper</th></tr></thead><tbody><tr><th scope="row">Translated</th><td>${fmt(c.translatedLow)}</td><td>${fmt(c.translatedHigh)}</td></tr><tr><th scope="row">Full covariance</th><td>${fmt(c.fullLow)}</td><td>${fmt(c.fullHigh)}</td></tr></tbody></table><p>Sum ${fmt(c.mean)} · variance ${fmt(c.variance)} · covariance ${fmt(c.covariance)}</p>`;
  $("coverage").textContent =
    `Under the joint-normal error model: translated coverage ${(100 * c.coverage).toFixed(4)}%, covariance-aware coverage ${(100 * c.fullCoverage).toFixed(4)}%. Analytic probabilities, not empirical measurements.`;
}
async function load() {
  $("status").textContent = "Checking the saved diagnostic cases…";
  stop();
  $("workspace").hidden = true;
  $("retry").hidden = true;
  try {
    const mr = await fetch("manifest.json", { cache: "no-store" });
    if (!mr.ok) throw Error("Manifest HTTP " + mr.status);
    const m = await mr.json(),
      r = await fetch("study.json");
    if (!r.ok) throw Error("Data HTTP " + r.status);
    const bytes = await r.arrayBuffer();
    if ((await digest(bytes)) !== m["study.json"])
      throw Error("Study checksum mismatch");
    data = JSON.parse(new TextDecoder().decode(bytes));
    if (data.cohort.settings.length !== 52 || data.cohort.cases.length !== 468)
      throw Error("Incomplete case collection");
    $("setting").replaceChildren();
    for (const s of data.cohort.settings) {
      const o = document.createElement("option");
      o.value = s.id;
      o.textContent = `${s.id} · base SE ${s.base_se}, interaction SE ${s.interaction_se}, ρ ${s.correlation ?? "undefined (zero base variance)"}`;
      $("setting").append(o);
    }
    $("coefficients").replaceChildren();
    for (const [i, c] of data.cohort.cases
      .filter((c) => c.setting === "C00")
      .entries()) {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = `Base ${c.base} + interaction ${c.interaction}`;
      $("coefficients").append(o);
    }
    $("setting").value = "C06";
    $("coefficients").value = "7";
    const s = data.analysis.summary;
    $("results").textContent =
      `Generic grid, not an estimated frequency for the source model: across ${s.settings} authored covariance settings: ${s.width_relation_counts.narrower} narrower translated intervals, ${s.width_relation_counts.equal} equal and ${s.width_relation_counts.wider} wider. Gaussian-model translated coverage ranges from ${pct(s.translated_gaussian_coverage_range[0])} to ${(100 * s.translated_gaussian_coverage_range[1]).toFixed(4)}%. Zero-exclusion differs in ${s.zero_exclusion_disagreements} of ${s.interval_cases} authored coefficient cases.`;
    $("note").value = readNote() || "";
    noteMessage();
    $("workspace").hidden = false;
    $("status").textContent =
      "Verified · 52 covariance settings · 468 authored coefficient cases.";
    choose();
    syncMotion();
  } catch (e) {
    $("workspace").hidden = true;
    $("status").textContent =
      "Could not load verified diagnostic: " + e.message;
    $("retry").hidden = false;
  }
}
$("retry").onclick = async () => {
  await load();
  if (!$("workspace").hidden) $("setting").focus();
};
$("setting").onchange = choose;
$("coefficients").onchange = choose;
$("calculate").onclick = () => {
  try {
    const ids = ["base", "interaction", "se-base", "se-interaction", "rho"];
    if (ids.some((id) => $(id).value.trim() === ""))
      throw Error("Fill all five inputs.");
    current = compute(...ids.map((id) => Number($(id).value)));
    custom = true;
    stop();
    point = 0;
    render();
    $("input-status").textContent =
      "User contrast calculated. No scientific result has been changed.";
  } catch (e) {
    $("input-status").textContent =
      e.message + " Previous valid view retained.";
  }
};
$("reset").onclick = () => {
  $("setting").value = "C06";
  $("coefficients").value = "7";
  $("input-status").textContent = "Illustrative authored case restored.";
  choose();
};
$("step").onclick = () => {
  stop();
  point = (point + 1) % 72;
  render();
};
$("play").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  if (motion.matches) {
    $("geometry-value").textContent =
      "Reduced motion: use Next geometry point for direct stepping.";
    return;
  }
  point = 0;
  $("play").textContent = "Stop trace";
  timer = setInterval(() => {
    point++;
    if (point >= 72) {
      point = 71;
      stop();
    }
    render();
  }, 100);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((e) => {
  if (!e[0].isIntersecting) stop();
}).observe($("geometry"));
motion.addEventListener("change", syncMotion);
$("note").addEventListener("focus", stop);
$("note").addEventListener("input", () => {
  stop();
  $("note-status").textContent =
    $("note").value === (readNote() || "")
      ? "Current note matches the saved value."
      : "Unsaved note edits. Save or download a copy to keep them.";
});
$("save").onclick = () => {
  stop();
  $("note-status").textContent = writeNote($("note").value)
    ? "Note saved in this browser."
    : "Note kept in this tab until you reload or close it. Browser storage is unavailable; download a copy.";
};
$("cancel").onclick = () => {
  stop();
  $("note").value = readNote() || "";
  noteMessage();
};
$("export").onclick = () => {
  stop();
  const saved = readNote();
  const payload = {
    application: "Contrast Ledger",
    protocol_commit: data.protocol_commit,
    source: data.source,
    scenario_kind: custom
      ? "user-entered mathematical scenario"
      : "authored frozen diagnostic",
    setting: custom ? null : setting,
    coefficient_pair: custom ? null : pair,
    current,
    gaussian_assumption: true,
    empirical_coverage_claimed: false,
    note: $("note").value,
    note_is_saved: saved !== null && saved === $("note").value,
    note_storage:
      saved === null
        ? persistentNote
          ? "none"
          : "unavailable"
        : persistentNote
          ? "browser"
          : "tab",
  };
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "contrast-ledger-contrast.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("note-status").textContent =
    "Download requested. The JSON includes the current calculation, source, assumptions and note.";
};
load();
