// Drag and drop on the board. The card moves at once, then the server saves the new stage.
// If saving fails, the card goes back, so the board never shows something that is not saved.
const board = document.querySelector("#board");
let dragged = null;

// Cards are ordered by close date, the same way as after a page reload
function insertByDate(list, card) {
  const next = [...list.children].find(
    (other) => other !== card && Number(other.dataset.close) > Number(card.dataset.close)
  );
  list.insertBefore(card, next || null);
}

// Moves the card inside the page. View Transitions animate the change where supported.
function placeCard(card, column) {
  const move = () => insertByDate(column.querySelector(".list-cards"), card);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) return move();
  card.style.viewTransitionName = "moving-card";
  const transition = document.startViewTransition(move);
  // The browser may skip the animation (for example in a hidden tab). The card is moved anyway.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    card.style.viewTransitionName = "";
  });
}

function updateTotals(stages) {
  for (const { stage, count, totalText } of stages) {
    const column = board.querySelector(`[data-stage="${stage}"]`);
    column.querySelector(".list-count").textContent = count;
    column.querySelector(".list-total").textContent = totalText;
  }
}

async function saveStage(id, stage) {
  const response = await fetch(`/deals/${id}/stage`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ stage }),
  });
  const data = await response.json();
  // fetch() does not throw on 400, 401 or 500, so the status is checked here
  if (!response.ok) throw new Error(data.error);
  return data;
}

async function moveCard(card, target) {
  const source = card.closest(".board-list");
  if (source === target) return;

  placeCard(card, target);
  card.classList.add("is-saving");
  try {
    const { stages } = await saveStage(card.dataset.id, target.dataset.stage);
    updateTotals(stages);
    showToast(`Moved to ${target.dataset.stage}`);
  } catch (error) {
    placeCard(card, source);
    showToast(error.message || "Could not move the deal", "error");
  } finally {
    card.classList.remove("is-saving");
  }
}

board.addEventListener("dragstart", (event) => {
  dragged = event.target.closest(".board-card");
  if (!dragged) return;
  event.dataTransfer.effectAllowed = "move";
  // The class is added after the browser has made the picture that follows the mouse
  requestAnimationFrame(() => dragged?.classList.add("is-dragging"));
});

board.addEventListener("dragend", () => {
  dragged?.classList.remove("is-dragging");
  dragged = null;
  board.querySelectorAll(".is-drop-target").forEach((column) => column.classList.remove("is-drop-target"));
});

board.addEventListener("dragover", (event) => {
  const column = event.target.closest(".board-list");
  if (!dragged || !column) return;
  event.preventDefault(); // without this the browser does not allow a drop
  board.querySelectorAll(".board-list").forEach((item) => {
    item.classList.toggle("is-drop-target", item === column);
  });
});

board.addEventListener("drop", (event) => {
  const column = event.target.closest(".board-list");
  if (!dragged || !column) return;
  event.preventDefault();
  dragged.classList.remove("is-dragging");
  moveCard(dragged, column);
});

// Hides cards that do not contain the typed text. This is only a quick filter for cards
// already on the page; the real search is done by MongoDB on the Table page.
document.querySelector("#board-filter").addEventListener("input", (event) => {
  const text = event.target.value.trim().toLowerCase();
  board.querySelectorAll(".board-card").forEach((card) => {
    card.hidden = !card.textContent.toLowerCase().includes(text);
  });
});
