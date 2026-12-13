// Asks the user before submitting any form that has a data-confirm attribute
// (used for every delete button). If the user clicks "Cancel", nothing is sent.
document.querySelectorAll("form[data-confirm]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    if (!window.confirm(form.dataset.confirm)) {
      event.preventDefault();
    }
  });
});
