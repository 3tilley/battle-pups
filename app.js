"use strict";

const gunSelect = document.querySelector("#gun");
const rows = document.querySelector("#rows");
const error = document.querySelector("#error");
const storageMessage = document.querySelector("#storage-message");
let guns;
let pins = {};

function showStorageError() {
  storageMessage.textContent = "Highlights cannot be saved in this browser; they will last only for this visit.";
  storageMessage.hidden = false;
}

function loadPins() {
  try {
    const saved = JSON.parse(localStorage.getItem("battle-pups-pins") || "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) pins = saved;
  } catch {
    showStorageError();
  }
}

function savePins() {
  try {
    localStorage.setItem("battle-pups-pins", JSON.stringify(pins));
  } catch {
    showStorageError();
  }
}

function selectedPins() {
  return Array.isArray(pins[gunSelect.value]) ? pins[gunSelect.value] : [];
}

function format(value, digits) {
  const rounded = Number(value.toFixed(digits));
  return (Object.is(rounded, -0) ? 0 : rounded).toFixed(digits);
}

function togglePin(distance) {
  const current = selectedPins();
  pins[gunSelect.value] = current.includes(distance)
    ? current.filter(item => item !== distance)
    : [...current, distance];
  savePins();
  safeRender();
}

function render() {
  const gun = guns[gunSelect.value];
  const unit = document.querySelector('input[name="unit"]:checked').value;
  const byDistance = new Map(gun.ballistics.map(row => [row.distance_m, row]));
  const zeros = Object.keys(gun.meta.zero_bias_offsets_mil).map(Number).sort((a, b) => a - b);
  const multiplier = unit === "moa" ? gun.meta.mil_to_moa : 1;
  const digits = unit === "moa" ? 2 : 1;
  const selected = selectedPins();
  const fragment = document.createDocumentFragment();

  for (const row of gun.ballistics) {
    if (!Number.isFinite(row.drop_100m_zero_mil) || !Number.isFinite(gun.meta.mil_to_moa)) {
      throw new Error(`Invalid drop or conversion for ${row.distance_m} m in ${gunSelect.value}.`);
    }
    const lowerZero = zeros.filter(zero => zero <= row.distance_m).at(-1);
    const higherZero = zeros.find(zero => zero > row.distance_m);
    const pinned = selected.includes(row.distance_m);
    const tr = document.createElement("tr");
    tr.dataset.distance = row.distance_m;
    tr.classList.toggle("major", row.distance_m % 100 === 0);
    tr.classList.toggle("pinned", pinned);
    tr.classList.add(bandClass(lowerZero));
    const distanceCell = document.createElement("td");
    const rawCell = document.createElement("td");
    const pinCell = document.createElement("td");
    distanceCell.textContent = `${row.distance_m} m`;
    rawCell.textContent = format(row.drop_100m_zero_mil * multiplier, digits);
    const corrections = [lowerZero, higherZero].map(zero => {
      const cell = document.createElement("td");
      if (zero === undefined) {
        cell.textContent = "N/A";
        cell.title = "No zero available in the data";
        return cell;
      }
      const zeroRow = byDistance.get(zero);
      const bias = gun.meta.zero_bias_offsets_mil[zero];
      if (!zeroRow || !Number.isFinite(zeroRow.drop_100m_zero_mil) || !Number.isFinite(bias)) {
        throw new Error(`Missing drop or bias for the ${zero} m zero in ${gunSelect.value}.`);
      }
      const hold = (row.drop_100m_zero_mil - zeroRow.drop_100m_zero_mil + bias) * multiplier;
      const rounded = Number(format(hold, digits));
      const direction = rounded > 0 ? "↑" : rounded < 0 ? "↓" : "—";
      cell.classList.add("correction", bandClass(zero));
      const label = document.createElement("span");
      label.className = "zero-label";
      label.textContent = `${zero} m`;
      const value = document.createElement("span");
      value.className = "hold";
      value.textContent = `${direction} ${format(Math.abs(hold), digits)}`;
      cell.setAttribute("aria-label", `${zero} metre zero: ${format(Math.abs(hold), digits)} ${unit}, ${rounded > 0 ? "hold over" : rounded < 0 ? "hold under" : "no correction"}`);
      cell.append(label, value);
      return cell;
    });
    pinCell.className = "pin-cell";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pin-button";
    button.setAttribute("aria-label", `${pinned ? "Unpin" : "Pin"} ${row.distance_m} metres`);
    button.setAttribute("aria-pressed", String(pinned));
    button.textContent = pinned ? "✳" : "+";
    button.addEventListener("click", event => {
      event.stopPropagation();
      togglePin(row.distance_m);
      rows.querySelector(`[data-distance="${row.distance_m}"] button`).focus();
    });
    pinCell.append(button);
    tr.append(distanceCell, rawCell, ...corrections, pinCell);
    tr.addEventListener("click", () => togglePin(row.distance_m));
    fragment.append(tr);
  }
  rows.replaceChildren(fragment);
  document.querySelector("#rifle-label").textContent = `/ ${gunSelect.value.toUpperCase()}`;
  document.querySelector("#unit-heading").textContent = `/ ${unit.toUpperCase()}`;
  document.querySelector("#table-summary").textContent = "ZERO: LOWER ≤ RANGE < HIGHER / BIAS APPLIED";
  document.querySelector("#row-count").textContent = `${gun.ballistics.length} DISTANCES`;
  renderScope(gun);
}

function bandClass(zero) {
  return Math.floor(zero / 100) % 2 === 0 ? "band-blue" : "band-green";
}

function renderScope(gun) {
  const details = document.querySelector("#scope-details");
  const scope = gun.meta.scope_6_10x_moa;
  details.hidden = !scope;
  if (details.hidden) return;
  const fragment = document.createDocumentFragment();
  for (const row of gun.ballistics) {
    const tr = document.createElement("tr");
    for (const [index, value] of [row.distance_m, row.moa_6_10x_unheld, row.moa_6_10x_held].entries()) {
      const td = document.createElement("td");
      if (typeof value !== "number") {
        td.textContent = "—";
      } else {
        td.textContent = index === 0 ? `${value} m` : `${format(value, 1)}${value > scope.max_graduated_mark ? " *" : ""}`;
        if (index !== 0 && value > scope.max_graduated_mark) td.className = "out-of-range";
      }
      tr.append(td);
    }
    fragment.append(tr);
  }
  document.querySelector("#scope-rows").replaceChildren(fragment);
}

function safeRender() {
  try {
    render();
    error.hidden = true;
  } catch (problem) {
    rows.replaceChildren();
    document.querySelector("#scope-details").hidden = true;
    error.textContent = `Unable to display ballistics: ${problem.message}`;
    error.hidden = false;
  }
}

gunSelect.addEventListener("change", safeRender);
document.querySelectorAll('input[name="unit"]').forEach(input => input.addEventListener("change", safeRender));
document.querySelector("#clear").addEventListener("click", () => {
  if (!guns) return;
  pins = {};
  savePins();
  safeRender();
});

loadPins();
fetch("data/ballistics.json")
  .then(response => {
    if (!response.ok) throw new Error(`Data request failed (${response.status}).`);
    return response.json();
  })
  .then(data => {
    guns = data;
    const keys = Object.keys(guns);
    if (!keys.length) throw new Error("No rifles found in the data file.");
    gunSelect.replaceChildren(...keys.map(key => new Option(key.toUpperCase(), key)));
    gunSelect.disabled = false;
    safeRender();
  })
  .catch(problem => {
    error.textContent = `Unable to load ballistics: ${problem.message}`;
    error.hidden = false;
    document.querySelector("#table-summary").textContent = "DATA UNAVAILABLE";
  });
