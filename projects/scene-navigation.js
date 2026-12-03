document.querySelectorAll(".scene-navigation select").forEach((selector) => {
  selector.addEventListener("change", () => {
    if (selector.value) {
      window.location.assign(selector.value);
    }
  });
});
