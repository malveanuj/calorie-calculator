const form = document.getElementById("calculatorForm");
const results = document.getElementById("results");
const copyBtn = document.getElementById("copyBtn");
const toast = document.getElementById("toast");

const fields = ["weight", "age", "heightFt", "heightIn", "sex", "activity", "goal"];

function roundToNearest10(value) {
  return Math.round(value / 10) * 10;
}

function getNumber(id) {
  return Number(document.getElementById(id).value);
}

function saveInputs() {
  const data = {};
  fields.forEach((id) => {
    data[id] = document.getElementById(id).value;
  });
  localStorage.setItem("calorieCalculatorInputs", JSON.stringify(data));
}

function loadInputs() {
  const saved = localStorage.getItem("calorieCalculatorInputs");
  if (!saved) return;

  try {
    const data = JSON.parse(saved);
    fields.forEach((id) => {
      if (data[id]) document.getElementById(id).value = data[id];
    });
  } catch {
    localStorage.removeItem("calorieCalculatorInputs");
  }
}

function calculatePlan() {
  const weightLb = getNumber("weight");
  const age = getNumber("age");
  const heightFt = getNumber("heightFt");
  const heightIn = getNumber("heightIn");
  const sex = document.getElementById("sex").value;
  const activity = Number(document.getElementById("activity").value);
  const goal = document.getElementById("goal").value;

  const weightKg = weightLb * 0.453592;
  const totalInches = heightFt * 12 + heightIn;
  const heightCm = totalInches * 2.54;

  let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
  bmr += sex === "male" ? 5 : -161;

  const maintenance = roundToNearest10(bmr * activity);
  const mildCut = roundToNearest10(maintenance - 300);
  const moderateCut = roundToNearest10(maintenance - 500);
  const leanBulk = roundToNearest10(maintenance + 250);

  const proteinLow = Math.round(weightLb * 0.8);
  const proteinHigh = Math.round(weightLb * 1.0);

  let mainTarget = maintenance;
  let description = "This is your estimated daily maintenance target.";

  if (goal === "cut") {
    mainTarget = moderateCut;
    description = "Start here for fat loss while keeping protein high and lifting consistently.";
  }

  if (goal === "bulk") {
    mainTarget = leanBulk;
    description = "A small surplus helps support muscle gain while limiting unnecessary fat gain.";
  }

  document.getElementById("mainTarget").textContent = `${mainTarget.toLocaleString()} kcal/day`;
  document.getElementById("goalDescription").textContent = description;
  document.getElementById("maintenance").textContent = maintenance.toLocaleString();
  document.getElementById("mildCut").textContent = mildCut.toLocaleString();
  document.getElementById("moderateCut").textContent = moderateCut.toLocaleString();
  document.getElementById("leanBulk").textContent = leanBulk.toLocaleString();
  document.getElementById("proteinTarget").textContent = `${proteinLow}–${proteinHigh}g/day`;

  results.dataset.copyText =
`My daily calorie plan:
Target: ${mainTarget.toLocaleString()} kcal/day
Maintenance: ${maintenance.toLocaleString()} kcal/day
Mild cut: ${mildCut.toLocaleString()} kcal/day
Moderate cut: ${moderateCut.toLocaleString()} kcal/day
Lean bulk: ${leanBulk.toLocaleString()} kcal/day
Protein: ${proteinLow}-${proteinHigh}g/day`;

  results.classList.remove("hidden");
  saveInputs();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculatePlan();
});

fields.forEach((id) => {
  document.getElementById(id).addEventListener("change", saveInputs);
});

copyBtn.addEventListener("click", async () => {
  const text = results.dataset.copyText || "";
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1500);
  } catch {
    alert(text);
  }
});

loadInputs();
