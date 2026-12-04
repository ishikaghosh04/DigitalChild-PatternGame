const STAR = "⭐";
const MOON = "🌙";

// A and B represent the two shapes.
// Blank positions start at 0 (first box) and end at 5 (last box).
// Copy levels show a colour pattern and accept either colour-to-shape mapping.
const levels = [
  { pattern: "ABABAB", blanks: [0, 1, 2, 3, 4, 5], copy: true },
  { pattern: "AABAAB", blanks: [0, 1, 2, 3, 4, 5], copy: true },
  { pattern: "ABAABA", blanks: [3, 4, 5], copy: false },
  { pattern: "ABBABB", blanks: [0, 1, 2], copy: false },
  { pattern: "BAABAA", blanks: [1, 2, 3], copy: false },
  { pattern: "ABBAAB", blanks: [0, 2, 4], copy: false },
  { pattern: "BAABBA", blanks: [1, 3, 5], copy: false }
];

const game = document.querySelector("#game");
const heading = document.querySelector("#level-heading");
const instructions = document.querySelector("#instructions");
const example = document.querySelector("#example");
const board = document.querySelector("#answer");
const result = document.querySelector("#result");
const shapeButtons = document.querySelectorAll(".shape");

let levelIndex = 0;
let expected = [];
let answer = [];
let firstChoice = null;
let firstResponseTime = null;
let startTime = 0;
let drag = null;

function shapeName(shape) {
  if (shape === null) return "empty";
  return shape === STAR ? "star" : "moon";
}

// Set up the current level and start its timer.
function loadLevel() {
  stopDragging();

  const level = levels[levelIndex];
  expected = Array.from(level.pattern, letter => letter === "A" ? STAR : MOON);
  answer = expected.map((shape, index) =>
    level.blanks.includes(index) ? null : shape
  );

  firstChoice = null;
  firstResponseTime = null;

  heading.textContent = `Level ${levelIndex + 1} of ${levels.length}`;
  instructions.textContent = level.copy
  ? "Copy the colour pattern. Use one shape for red and the other for blue."
  : "Use the red and blue pattern above to fill the empty boxes. Use a star for red and a moon for blue.";

// Show one reference ball above each answer box, including on fill-in levels.
example.hidden = false;
example.replaceChildren();

const colourNames = [];

for (const letter of level.pattern) {
  const isRed = letter === "A";
  const ball = document.createElement("span");

  ball.textContent = isRed ? "🔴" : "🔵";
  ball.setAttribute("aria-hidden", "true");
  example.appendChild(ball);

  colourNames.push(isRed ? "red" : "blue");
}

example.setAttribute("aria-label", `Example pattern: ${colourNames.join(", ")}`);
  board.replaceChildren();

  answer.forEach((shape, index) => {
    const editable = level.blanks.includes(index);
    const slot = document.createElement(editable ? "button" : "span");
    slot.className = editable ? "slot" : "slot given";
    slot.dataset.index = index;
    if (editable) {
      slot.type = "button";
    } else {
      slot.setAttribute("role", "img");
    }
    updateSlot(slot, shape);
    board.appendChild(slot);
  });

  startTime = performance.now();
}

function updateSlot(slot, shape) {
  const position = Number(slot.dataset.index) + 1;
  const given = slot.classList.contains("given") ? "given " : "";

  slot.textContent = shape ?? "";
  slot.setAttribute("aria-label", `Box ${position}, ${given}${shapeName(shape)}`);
}

// Record the timing on the first successful placement in this level.
function placeShape(index, shape) {
  if (!levels[levelIndex]?.blanks.includes(index)) return;

  if (firstChoice === null) {
    firstChoice = shape;
    firstResponseTime = (performance.now() - startTime) / 1000;
  }

  answer[index] = shape;
  updateSlot(board.children[index], shape);
  result.textContent = "";
}
const sessionId = crypto.randomUUID();
const researchStatus = document.querySelector("#research-status");
const checkButton = document.querySelector("#check");
const resetButton = document.querySelector("#reset");
let savingSubmission = false;

function openResultsDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("pattern-game-results", 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore("submissions", { keyPath: "id" });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveSubmission(submission) {
  const db = await openResultsDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = db.transaction("submissions", "readwrite");
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error);
      transaction.objectStore("submissions").put(submission);
    });
  } finally {
    db.close();
  }
}

document.querySelector("#export-csv").addEventListener("click", async () => {
  try {
    const db = await openResultsDatabase();
    let rows;

    try {
      rows = await new Promise((resolve, reject) => {
        const transaction = db.transaction("submissions", "readonly");
        const request = transaction.objectStore("submissions").getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } finally {
      db.close();
    }

    if (rows.length === 0) {
      researchStatus.textContent = "There are no saved submissions yet.";
      return;
    }

    rows.sort((a, b) =>
      a.submittedAt.localeCompare(b.submittedAt) || a.level - b.level
    );

    const columns = [
      "sessionId", "gameVersion", "submittedAt", "level", "task",
      "pattern", "blankPositions", "firstChoice", "firstResponseTime",
      "completionTime", "correct", "answer"
    ];

    const csvCell = value => {
      const text = Array.isArray(value) ? value.join(" ") : String(value ?? "");
      return `"${text.replaceAll('"', '""')}"`;
    };

    const csv = [
      columns.join(","),
      ...rows.map(row => columns.map(column => csvCell(row[column])).join(","))
    ].join("\r\n");

    const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pattern-game-results.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    researchStatus.textContent = `Export requested for ${rows.length} submissions.`;
  } catch (error) {
    console.error("CSV export failed:", error);
    researchStatus.textContent = "Could not export the results. Please try again.";
  }
});
// Log a completed submission, then advance regardless of correctness.
async function checkAnswer() {
  const level = levels[levelIndex];
  if (!level || savingSubmission) return;

  if (answer.includes(null)) {
    result.textContent = "Fill all the empty boxes first!";
    return;
  }

  const matches = answer.every((shape, index) => shape === expected[index]);
  const matchesSwapped = level.copy &&
    answer.every((shape, index) => shape !== expected[index]);

  const submission = {
    id: `${sessionId}-${levelIndex + 1}`,
    sessionId,
    gameVersion: "v1",
    submittedAt: new Date().toISOString(),
    level: levelIndex + 1,
    task: level.copy ? "copy" : "fill-in-the-blanks",
    pattern: level.pattern,
    blankPositions: level.blanks.map(index => index + 1),
    firstChoice,
    firstResponseTime,
    completionTime: (performance.now() - startTime) / 1000,
    correct: matches || matchesSwapped,
    answer: [...answer]
  };

  savingSubmission = true;
  checkButton.disabled = true;
  resetButton.disabled = true;
  stopDragging();

  try {
    await saveSubmission(submission);
  } catch (error) {
    console.error("Could not save submission:", error);
    result.textContent = "Could not save this level. Please tap Check again.";
    return;
  } finally {
    savingSubmission = false;
    checkButton.disabled = false;
    resetButton.disabled = false;
  }

  console.log(submission);
  levelIndex += 1;

  if (levelIndex === levels.length) {
    game.hidden = true;
    heading.textContent = "All levels complete";
  } else {
    loadLevel();
  }

  heading.focus();
  result.textContent = "Thanks for trying";
}

function resetGame() {
  if (!levels[levelIndex]) return;

  result.textContent = "";
  loadLevel();
}

document.querySelector("#check").addEventListener("click", checkAnswer);
document.querySelector("#reset").addEventListener("click", resetGame);

// Drag a shape from the tray with a finger or mouse.
shapeButtons.forEach(button => {
  button.addEventListener("pointerdown", event => {
    if (savingSubmission || drag || event.button !== 0) return;

    const ghost = document.createElement("div");
    ghost.className = "shape drag-ghost";
    ghost.textContent = button.dataset.shape;
    ghost.setAttribute("aria-hidden", "true");
    document.body.appendChild(ghost);

    drag = { pointerId: event.pointerId, button, ghost, target: null };
    button.setPointerCapture(event.pointerId);
    moveGhost(event);
  });

  button.addEventListener("lostpointercapture", event => {
    if (drag?.pointerId === event.pointerId) stopDragging();
  });
});

function moveGhost(event) {
  drag.ghost.style.left = `${event.clientX}px`;
  drag.ghost.style.top = `${event.clientY}px`;
}

// Only editable boxes are buttons, so given shapes cannot be overwritten.
function editableSlotAt(element) {
  const slot = element?.closest("button.slot");
  return slot && board.contains(slot) ? slot : null;
}

document.addEventListener("pointermove", event => {
  if (drag?.pointerId !== event.pointerId) return;

  moveGhost(event);
  drag.target?.classList.remove("highlight");

  const element = document.elementFromPoint(event.clientX, event.clientY);
  drag.target = editableSlotAt(element);
  drag.target?.classList.add("highlight");
});

// Place a shape only when a drag ends over an editable box.
document.addEventListener("pointerup", event => {
  if (drag?.pointerId !== event.pointerId) return;

  const element = document.elementFromPoint(event.clientX, event.clientY);
  const slot = editableSlotAt(element);

  if (slot) {
    placeShape(Number(slot.dataset.index), drag.button.dataset.shape);
  }

  stopDragging();
});

document.addEventListener("pointercancel", event => {
  if (drag?.pointerId === event.pointerId) stopDragging();
});

function stopDragging() {
  if (!drag) return;

  const { button, pointerId, ghost, target } = drag;
  drag = null;
  target?.classList.remove("highlight");
  ghost.remove();

  if (button.hasPointerCapture(pointerId)) {
    button.releasePointerCapture(pointerId);
  }
}

loadLevel();