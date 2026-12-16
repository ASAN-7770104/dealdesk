// Marks an activity as done without reloading the page.
// Without JavaScript the same form works as a normal POST with a redirect.
document.querySelectorAll(".activity-check").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const item = form.closest(".activity");
    const button = form.querySelector(".check");
    button.disabled = true; // a double click would switch it back
    try {
      const response = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      item.classList.toggle("is-done", data.done);
      item.classList.toggle("is-overdue", !data.done && item.dataset.past === "true");
      const label = data.done ? "Mark as open" : "Mark as done";
      button.title = label;
      button.setAttribute("aria-label", label);
      showToast(data.done ? "Marked as done" : "Reopened");
    } catch (error) {
      showToast(error.message || "Could not save the change", "error");
    } finally {
      button.disabled = false;
    }
  });
});
