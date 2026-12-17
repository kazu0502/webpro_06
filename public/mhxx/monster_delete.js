"use strict";

const deleteButton = document.getElementById("monster-delete");
const dialog = document.getElementById("monster-delete-dialog");
const confirmButton = document.getElementById("monster-delete-confirm");
const errorMessage = document.getElementById("monster-delete-error");

deleteButton.addEventListener("click", () => dialog.showModal());

confirmButton.addEventListener("click", async () => {
  dialog.close();
  deleteButton.disabled = true;
  errorMessage.textContent = "";

  try {
    const response = await fetch(deleteButton.dataset.url, { method: "DELETE" });
    if (response.ok) {
      window.location.assign("/mhxx/monsters");
      return;
    }

    const result = await response.json();
    errorMessage.textContent = result.error;
  } catch {
    errorMessage.textContent = "削除できませんでした。時間をおいて再度お試しください。";
  }
  deleteButton.disabled = false;
});
