const toggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");

if (toggle && navigation) {
  toggle.hidden = false;
  const closeMenu = () => toggle.setAttribute("aria-expanded", "false");
  toggle.addEventListener("click", () => {
    toggle.setAttribute(
      "aria-expanded",
      String(toggle.getAttribute("aria-expanded") !== "true"),
    );
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".header-inner")) closeMenu();
  });
  window
    .matchMedia("(min-width: 1001px)")
    .addEventListener("change", closeMenu);
}

const subjectField = document.querySelector("#assunto");
const requestedSubject = new URLSearchParams(window.location.search).get(
  "assunto",
);

if (
  subjectField &&
  requestedSubject &&
  [...subjectField.options].some((option) => option.value === requestedSubject)
) {
  subjectField.value = requestedSubject;
}
