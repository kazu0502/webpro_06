"use strict";

const deleteButton = document.getElementById("record-delete");
const dialog = document.getElementById("record-delete-dialog");
const confirmButton = document.getElementById("record-delete-confirm");
const errorMessage = document.getElementById("record-delete-error");

deleteButton.addEventListener("click", () => dialog.showModal());

confirmButton.addEventListener("click", async () => {
  dialog.close();
  deleteButton.disabled = true;
  errorMessage.textContent = "";

  try {
    const response = await fetch(deleteButton.dataset.url, { method: "DELETE" });
    if (response.ok) {
      window.location.assign(deleteButton.dataset.returnUrl);
      return;
    }

    const result = await response.json();
    errorMessage.textContent = result.error;
  } catch {
    errorMessage.textContent = "削除できませんでした。時間をおいて再度お試しください。";
  }
  deleteButton.disabled = false;
});
