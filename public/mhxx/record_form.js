"use strict";

const form = document.getElementById("record-form");
const errorMessage = form.querySelector("[role=alert]");
const submitButton = form.querySelector("button[type=submit]");

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton.disabled) {
    return;
  }

  submitButton.disabled = true;
  errorMessage.textContent = "";

  try {
    const response = await fetch(form.action, {
      method: form.dataset.method,
      body: new URLSearchParams(new FormData(form))
    });
    if (response.ok) {
      window.location.assign(form.dataset.returnUrl);
      return;
    }

    const result = await response.json();
    errorMessage.textContent = result.error;
  } catch {
    errorMessage.textContent = "保存できませんでした。時間をおいて再度お試しください。";
  }
  submitButton.disabled = false;
});
