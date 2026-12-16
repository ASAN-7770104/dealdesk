// Asks the user before submitting any form that has a data-confirm attribute
// (used for every delete button). If the user clicks "Cancel", nothing is sent.
// <dialog> closes with Esc and keeps the keyboard focus inside by itself.
const dialog = document.querySelector("#confirm-dialog");
let formToSend = null;

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!form.dataset.confirm) return;
  event.preventDefault();
  formToSend = form;
  dialog.querySelector("#confirm-text").textContent = form.dataset.confirm;
  dialog.returnValue = ""; // forget the answer from the previous time
  dialog.showModal();
});

dialog.addEventListener("close", () => {
  // form.submit() does not fire "submit" again, so the question is not repeated
  if (dialog.returnValue === "yes") formToSend.submit();
});
