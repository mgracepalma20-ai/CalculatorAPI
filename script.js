/* =========================================
   Calculator (HTML/CSS/JS)
   - No eval() (safer + cleaner)
   - Supports: +, -, *, /, %, sign toggle, decimals
   - Handles chaining operations
========================================= */

const prevEl = document.getElementById("previous");
const currEl = document.getElementById("current");

const numberButtons = document.querySelectorAll("[data-num]");
const opButtons = document.querySelectorAll("[data-op]");
const actionButtons = document.querySelectorAll("[data-action]");

let currentValue = "0";
let previousValue = "";
let operator = null;
let justCalculated = false;

/* -----------------------------
   Update the display
------------------------------ */
function updateDisplay() {
  currEl.textContent = currentValue;
  if (operator && previousValue !== "") {
    prevEl.textContent = `${previousValue} ${displayOp(operator)}`;
  } else {
    prevEl.textContent = previousValue;
  }
}

/* Show nicer symbols in the UI */
function displayOp(op) {
  if (op === "/") return "÷";
  if (op === "*") return "×";
  if (op === "-") return "−";
  return op;
}

/* -----------------------------
   Add number or decimal
------------------------------ */
function appendNumber(num) {
  if (justCalculated) {
    currentValue = "0";
    justCalculated = false;
  }

  // Decimal rules
  if (num === ".") {
    if (currentValue.includes(".")) return;
    currentValue += ".";
    updateDisplay();
    return;
  }

  // Avoid leading zeros
  if (currentValue === "0") currentValue = num;
  else currentValue += num;

  updateDisplay();
}

/* -----------------------------
   Choose an operator (+ - * /)
------------------------------ */
function chooseOperator(op) {
  if (currentValue === "0" && previousValue === "") return;

  // If we already have an operator, compute first (chaining)
  if (operator && previousValue !== "" && !justCalculated) {
    compute();
  }

  operator = op;
  previousValue = currentValue;
  currentValue = "0";
  justCalculated = false;
  updateDisplay();
}

/* -----------------------------
   Compute the result
------------------------------ */
function compute() {
  if (!operator || previousValue === "") return;

  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);

  if (Number.isNaN(a) || Number.isNaN(b)) return;

  let result;

  switch (operator) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "*": result = a * b; break;
    case "/":
      if (b === 0) {
        currentValue = "Error";
        previousValue = "";
        operator = null;
        updateDisplay();
        return;
      }
      result = a / b;
      break;
    default:
      return;
  }

  // Fix floating point weirdness (e.g., 0.1 + 0.2)
  currentValue = formatResult(result);
  previousValue = "";
  operator = null;
  justCalculated = true;
  updateDisplay();
}

/* Format result: limit to reasonable digits */
function formatResult(num) {
  const str = num.toString();
  if (str.includes(".")) {
    return parseFloat(num.toFixed(10)).toString();
  }
  return str;
}

/* -----------------------------
   Utility actions
------------------------------ */
function clearAll() {
  currentValue = "0";
  previousValue = "";
  operator = null;
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  if (justCalculated) {
    currentValue = "0";
    justCalculated = false;
    updateDisplay();
    return;
  }

  if (currentValue.length <= 1) currentValue = "0";
  else currentValue = currentValue.slice(0, -1);

  updateDisplay();
}

function toggleSign() {
  if (currentValue === "0" || currentValue === "Error") return;
  if (currentValue.startsWith("-")) currentValue = currentValue.slice(1);
  else currentValue = "-" + currentValue;
  updateDisplay();
}

function percent() {
  if (currentValue === "Error") return;
  const val = parseFloat(currentValue);
  if (Number.isNaN(val)) return;
  currentValue = formatResult(val / 100);
  updateDisplay();
}

/* -----------------------------
   Event Listeners
------------------------------ */
numberButtons.forEach(btn => {
  btn.addEventListener("click", () => appendNumber(btn.dataset.num));
});

opButtons.forEach(btn => {
  btn.addEventListener("click", () => chooseOperator(btn.dataset.op));
});

actionButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.action;
    if (action === "clear") clearAll();
    if (action === "delete") deleteLast();
    if (action === "equals") compute();
    if (action === "sign") toggleSign();
    if (action === "percent") percent();
  });
});

/* Bonus: keyboard support */
document.addEventListener("keydown", (e) => {
  const key = e.key;

  if ((key >= "0" && key <= "9") || key === ".") appendNumber(key);
  if (key === "+" || key === "-" || key === "*" || key === "/") chooseOperator(key);
  if (key === "Enter" || key === "=") compute();
  if (key === "Backspace") deleteLast();
  if (key.toLowerCase() === "c") clearAll();
});

// Initial render
updateDisplay();
