// iPhone security guide: level filter, search and checkmarks. The page works without this file.
(() => {
  const KEY = "iphone-guide";
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const byId = (id) => document.getElementById(id);
  const firstSteps = $(".one"), steps = $(".steps > li"), topics = $(".topic"), views = $(".view");
  const hints = {
    1: "Worth doing for almost everyone, with little inconvenience.",
    2: "Adds steps that take more effort or cost some convenience.",
    3: "Everything, for people who could be singled out. Some steps make the phone harder to live with.",
  };

  let level = 1, done = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    if (hints[saved.level]) level = saved.level;
    if (Array.isArray(saved.done)) done = new Set(saved.done);
  } catch {}
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ level, done: [...done] })); } catch {}
  };

  const text = new Map(steps.map((li) => [li, li.textContent.toLowerCase()]));
  const need = (li) => +li.dataset.l;
  const query = byId("q");

  function paint() {
    const words = query.value.toLowerCase().split(/\s+/).filter(Boolean);
    // The last topic stays visible so a person who is being targeted can find it at any level.
    const shown = (li) => words.length ? words.every((w) => text.get(li).includes(w))
      : need(li) <= level || li.closest("#targeted");
    steps.forEach((li) => (li.hidden = !shown(li)));
    topics.forEach((t) => {
      const visible = $(".steps > li", t).filter((li) => !li.hidden);
      t.hidden = !visible.length;
      $(".steps > li", t).forEach((li) => li.classList.toggle("end", li === visible.at(-1)));
    });
    [...firstSteps, ...steps].forEach((li) => {
      li.classList.toggle("done", done.has(li.id));
      byId("done-" + li.id).checked = done.has(li.id);
    });
    const goal = [...firstSteps, ...steps].filter((li) => need(li) <= level);
    const n = goal.filter((li) => done.has(li.id)).length;
    byId("count").textContent = n + " of " + goal.length + " done";
    byId("fill").style.width = (n / goal.length) * 100 + "%";
    byId("hint").textContent = words.length ? "Showing matches from every level." : hints[level];
    byId("none").hidden = !words.length || steps.some((li) => !li.hidden);
    $("[name=lvl]").forEach((r) => (r.checked = +r.value === level));
  }

  // Each hash is a view, a topic or a step. A link to a step opens it, and raises the level if needed.
  function go() {
    const target = (location.hash && byId(location.hash.slice(1))) || null;
    const view = target?.closest(".view") || views[0];
    views.forEach((v) => (v.hidden = v !== view));
    $(".bar a").forEach((a) => a.hash === "#" + view.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    if (!target) return;
    if (target.matches(".steps > li, .topic")) query.value = "";
    if (target.matches(".steps > li")) {
      if (!target.closest("#targeted")) level = Math.max(level, need(target));
      target.querySelector("details").open = true;
    }
    paint();
    target.scrollIntoView({ behavior: "instant" });
  }

  document.addEventListener("change", (e) => {
    if (e.target.name === "lvl") level = +e.target.value;
    else if (e.target.id.startsWith("done-")) done[e.target.checked ? "add" : "delete"](e.target.id.slice(5));
    else return;
    save();
    paint();
  });
  query.addEventListener("input", paint);
  addEventListener("hashchange", go);
  addEventListener("beforeprint", () => { views.forEach((v) => (v.hidden = false)); $(".steps details").forEach((d) => (d.open = true)); });
  addEventListener("afterprint", go);

  $(".levels, .find").forEach((el) => (el.hidden = false));
  paint();
  go();
})();
