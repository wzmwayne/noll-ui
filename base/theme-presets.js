// Shared theme presets and helpers.
// Used by both the theme playground and the site-wide preset switcher.

// A global, so the theme playground and the preset switcher can share it
window.mdstTheme = (() => {
  const unitVars = {
    "--mdst-radius": "px",
    "--mdst-border-width": "px",
  };

  function toCSSValue(varName, rawValue) {
    return unitVars[varName] ? rawValue + unitVars[varName] : rawValue;
  }

  function toRawValue(varName, cssValue) {
    if (unitVars[varName]) {
      return cssValue.replace(unitVars[varName], "");
    }
    return cssValue;
  }

  const presets = {
    // One scheme only: the dark neutral palette from base/tokens.css. Keep
    // this in step with the tokens so the playground and the library agree.
    default: {
      "--mdst-color-fg": "#e6e6e6",
      "--mdst-color-bg": "#0f0f0f",
      "--mdst-color-border": "#2a2a2a",
      "--mdst-color-muted": "#8c8c8c",
      "--mdst-color-subtle": "#1a1a1a",
      "--mdst-color-focus": "#e6e6e6",
      "--mdst-color-danger": "#cf6b6b",
      "--mdst-color-warning": "#c9a34a",
      "--mdst-color-success": "#6fbf8f",
      "--mdst-radius": "0",
      "--mdst-border-width": "1",
    },
  };

  // Groups for rendering optgroups in dropdowns
  const presetGroups = [{ label: "noll-ui", presets: ["default"] }];

  // Display names for presets (only where they differ from the key)
  const presetLabels = {
    default: "Dark neutral",
  };

  // Build CSS-ready vars object from a raw preset
  /* A preset only lists the tokens it changes. resolvePreset fills in the
     rest from the default preset, and subtle from the same mix tokens.css
     uses (7% of the text colour into the background), so every preset
     sets every token and switching themes never leaves one behind. */
  function mixHex(a, b, amount) {
    const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    let out = "#";
    for (let i = 0; i < 3; i++) {
      const value = Math.round(channel(a, i) * amount + channel(b, i) * (1 - amount));
      out += value.toString(16).padStart(2, "0");
    }
    return out;
  }

  function resolvePreset(name) {
    const preset = presets[name];
    if (!preset) return null;
    const resolved = { ...presets.default, ...preset };
    if (!("--mdst-color-subtle" in preset)) {
      resolved["--mdst-color-subtle"] = mixHex(resolved["--mdst-color-fg"], resolved["--mdst-color-bg"], 0.07);
    }
    return resolved;
  }

  function buildCSSVars(rawPreset) {
    const result = {};
    for (const key in rawPreset) {
      result[key] = toCSSValue(key, rawPreset[key]);
    }
    return result;
  }

  // Apply a CSS vars object to :root
  function applyVars(cssVars) {
    const style = document.documentElement.style;
    for (const key in cssVars) {
      style.setProperty(key, cssVars[key]);
    }
  }

  // Clear all theme overrides from :root inline styles
  function clearVars() {
    const style = document.documentElement.style;
    const keys = Object.keys(resolvePreset("default"));
    for (let i = 0; i < keys.length; i++) {
      style.removeProperty(keys[i]);
    }
  }

  // Persist CSS-ready vars to localStorage
  function persist(cssVars) {
    try {
      localStorage.setItem("mdst-theme", JSON.stringify(cssVars));
    } catch {
      localStorage.removeItem("mdst-theme");
    }
  }

  // Load stored CSS vars, or null if nothing valid is stored
  function load() {
    try {
      const raw = localStorage.getItem("mdst-theme");
      if (!raw) return null;
      const stored = JSON.parse(raw);
      if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
        throw 0;
      }
      return stored;
    } catch {
      localStorage.removeItem("mdst-theme");
      return null;
    }
  }

  // Apply a named preset: set vars, persist, return true. Returns false if unknown.
  function applyPreset(name) {
    const preset = resolvePreset(name);
    if (!preset) return false;
    const cssVars = buildCSSVars(preset);
    applyVars(cssVars);
    persist(cssVars);
    return true;
  }

  // Reset to default: clear inline styles, remove stored theme
  function reset() {
    clearVars();
    localStorage.removeItem("mdst-theme");
  }

  // Detect which preset matches a CSS vars object, or null if custom
  function detectPreset(cssVars) {
    const names = Object.keys(presets);
    for (let i = 0; i < names.length; i++) {
      const name = names[i];
      const preset = buildCSSVars(resolvePreset(name));
      let match = true;
      for (const key in preset) {
        if (preset[key] !== cssVars[key]) {
          match = false;
          break;
        }
      }
      if (match) return name;
    }
    return null;
  }

  // Build <optgroup> and <option> elements into a <select>
  function buildSelectOptions(selectEl, includeCustom) {
    for (let i = 0; i < presetGroups.length; i++) {
      const group = presetGroups[i];
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.label;
      for (let j = 0; j < group.presets.length; j++) {
        const name = group.presets[j];
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = presetLabels[name] || name;
        optgroup.appendChild(opt);
      }
      selectEl.appendChild(optgroup);
    }
    if (includeCustom) {
      const customOpt = document.createElement("option");
      customOpt.value = "";
      customOpt.textContent = "Custom";
      customOpt.disabled = true;
      selectEl.appendChild(customOpt);
    }
  }

  return {
    unitVars: unitVars,
    toCSSValue: toCSSValue,
    toRawValue: toRawValue,
    presets: presets,
    resolvePreset: resolvePreset,
    presetGroups: presetGroups,
    presetLabels: presetLabels,
    buildCSSVars: buildCSSVars,
    applyVars: applyVars,
    clearVars: clearVars,
    persist: persist,
    load: load,
    applyPreset: applyPreset,
    reset: reset,
    detectPreset: detectPreset,
    buildSelectOptions: buildSelectOptions,
  };
})();
