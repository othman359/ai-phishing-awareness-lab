(() => {
  const links = Array.from(document.querySelectorAll(".portal-side-nav a"));
  function activate(link) {
    links.forEach(item => {
      item.classList.toggle("active", item === link);
      if (item === link) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  }
  links.forEach(link => link.addEventListener("click", () => activate(link)));
  const initial = links.find(link => link.hash === location.hash) || links[0];
  if (initial) activate(initial);
  window.addEventListener("hashchange", () => {
    const link = links.find(item => item.hash === location.hash);
    if (link) activate(link);
  });
})();
