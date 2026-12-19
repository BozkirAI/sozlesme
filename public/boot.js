try {
  var preset = localStorage.getItem("bozkir-sozlesme-theme-preset");
  var osDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  var darkPresets = { "bw-dark": "#000000", midnight: "#0b0f17" };
  var lightPresets = { "bw-light": "#ffffff", paper: "#f7f4ec" };
  var chosen = preset || (osDark ? "bw-dark" : "bw-light");
  var validPreset =
    darkPresets[chosen] || lightPresets[chosen]
      ? chosen
      : osDark
        ? "bw-dark"
        : "bw-light";
  var isDark = Boolean(darkPresets[validPreset]);
  var mode = isDark ? "dark" : "light";
  var bg = darkPresets[validPreset] || lightPresets[validPreset] || "#ffffff";
  var ink = isDark ? "#ffffff" : "#000000";
  var root = document.documentElement;
  root.dataset.theme = mode;
  root.dataset.preset = validPreset;
  root.style.setProperty("--boot-bg", bg);
  root.style.setProperty("--boot-ink", ink);
  var cs = document.querySelector('meta[name="color-scheme"]');
  if (cs) cs.setAttribute("content", mode);
  var tc = document.createElement("meta");
  tc.name = "theme-color";
  tc.id = "theme-color-override";
  tc.content = bg;
  document.head.appendChild(tc);
  if (localStorage.getItem("bozkir-sozlesme-low-ram") === "1") {
    root.dataset.animations = "off";
    root.dataset.effects = "off";
  }
} catch (e) {}
