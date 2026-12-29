/* Faster, no-page-reload submissions for HEY! FormSubmit forms. */
(() => {
  document.querySelectorAll('form[action*="formsubmit.co"]').forEach((form) => {
    if (form.dataset.fastSubmit === "true") return;
    form.dataset.fastSubmit = "true";
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector('button[type="submit"], input[type="submit"]');
      let status = form.querySelector('[data-form-status], .form-message, [role="status"]');
      if (!status) {
        status = document.createElement("p");
        status.className = "form-message";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.style.minHeight = "1.5em";
        form.appendChild(status);
      }
      if (form.dataset.submitting === "true") return;
      form.dataset.submitting = "true";
      const originalLabel = button ? (button.tagName === "INPUT" ? button.value : button.innerHTML) : "";
      if (button) {
        button.disabled = true;
        if (button.tagName === "INPUT") button.value = "Sending…";
        else button.textContent = "Sending…";
      }
      status.textContent = "Sending securely…";
      status.style.color = "inherit";
      try {
        const endpoint = form.action.replace("https://formsubmit.co/", "https://formsubmit.co/ajax/");
        const payload = Object.fromEntries(new FormData(form).entries());
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === "false" || result.success === false) {
          throw new Error(result.message || "We couldn't send this yet. Please try again.");
        }
        form.reset();
        status.textContent = "Thank you! Your message has been sent to HEY! We'll be in touch where needed.";
        status.style.color = "#236b50";
      } catch (error) {
        status.textContent = error.message || "Connection issue. Please try again or email heyinitiativeke@gmail.com.";
        status.style.color = "#a33b32";
      } finally {
        form.dataset.submitting = "false";
        if (button) {
          button.disabled = false;
          if (button.tagName === "INPUT") button.value = originalLabel;
          else button.innerHTML = originalLabel;
        }
      }
    });
  });
})();
