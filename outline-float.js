(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__am2FloatingOutlineInitialized) return;
  window.__am2FloatingOutlineInitialized = true;

  var root, toggleBtn, badgeEl, panel, searchInput, listEl, sidebarToggleBtn;
  var headings = [];
  var isOpen = false;
  var sidebarCollapsed = false;
  var SIDEBAR_STORAGE_KEY = "am2-sidebar-collapsed";
  var lastSignature = "";
  var rebuildTimer = null;
  var scrollRaf = null;

  function createSidebarIconSvg(collapsed) {
    if (collapsed) {
      return (
        '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline points="6 3.5 10.5 8 6 12.5"></polyline>' +
        "</svg>"
      );
    }
    return (
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="10 3.5 5.5 8 10 12.5"></polyline>' +
      "</svg>"
    );
  }

  function applySidebarState(collapsed, persist) {
    sidebarCollapsed = !!collapsed;
    document.documentElement.classList.toggle("am2-sidebar-collapsed", sidebarCollapsed);
    if (sidebarToggleBtn) {
      sidebarToggleBtn.setAttribute("aria-expanded", sidebarCollapsed ? "false" : "true");
      var label = sidebarCollapsed ? "展开左侧导航栏 ( [ )" : "收起左侧导航栏 ( [ )";
      sidebarToggleBtn.setAttribute("aria-label", label);
      sidebarToggleBtn.title = label;
      sidebarToggleBtn.innerHTML = createSidebarIconSvg(sidebarCollapsed);
    }
    if (persist) {
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, sidebarCollapsed ? "1" : "0");
      } catch (err) {
        // ignore
      }
    }
  }

  function ensureSidebarToggle() {
    if (sidebarToggleBtn && document.body.contains(sidebarToggleBtn)) return;
    var existing = document.getElementById("am2-sidebar-toggle");
    if (existing) existing.remove();

    sidebarToggleBtn = document.createElement("button");
    sidebarToggleBtn.id = "am2-sidebar-toggle";
    sidebarToggleBtn.type = "button";
    sidebarToggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      applySidebarState(!sidebarCollapsed, true);
    });
    document.body.appendChild(sidebarToggleBtn);

    var saved = false;
    try {
      saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
    } catch (err) {
      saved = false;
    }
    applySidebarState(saved, false);
  }

  function createIconSvg() {
    return (
      '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' +
      '<path d="M2 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm3.75-1.5a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Zm0 5a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Zm0 5a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5ZM3 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-1 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path>' +
      "</svg>"
    );
  }

  function extractHeadingText(el) {
    var clone = el.cloneNode(true);
    var removeSelectors = "button, svg, .sr-only, [aria-hidden='true']";
    var noise = clone.querySelectorAll(removeSelectors);
    for (var i = 0; i < noise.length; i++) {
      noise[i].remove();
    }
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function ensureUI() {
    ensureSidebarToggle();
    if (root && document.body.contains(root)) return;
    var existing = document.getElementById("am2-outline-root");
    if (existing) existing.remove();

    root = document.createElement("div");
    root.id = "am2-outline-root";
    root.setAttribute("data-empty", "true");

    toggleBtn = document.createElement("button");
    toggleBtn.id = "am2-outline-toggle";
    toggleBtn.type = "button";
    toggleBtn.setAttribute("aria-haspopup", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-label", "打开本页目录");
    toggleBtn.innerHTML =
      createIconSvg() +
      '<span>目录</span><span class="am2-outline-badge" id="am2-outline-count">0</span>';
    badgeEl = toggleBtn.querySelector("#am2-outline-count");

    panel = document.createElement("div");
    panel.id = "am2-outline-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "本页大纲目录");

    var header = document.createElement("div");
    header.className = "am2-outline-header";
    var title = document.createElement("span");
    title.className = "am2-outline-title";
    title.textContent = "本页目录";
    var closeBtn = document.createElement("button");
    closeBtn.className = "am2-outline-close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "关闭目录");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });
    header.appendChild(title);
    header.appendChild(closeBtn);

    var searchWrap = document.createElement("div");
    searchWrap.className = "am2-outline-search-wrap";
    searchInput = document.createElement("input");
    searchInput.className = "am2-outline-search";
    searchInput.type = "search";
    searchInput.placeholder = "筛选本页标题...";
    searchInput.setAttribute("aria-label", "筛选本页标题");
    searchInput.addEventListener("input", function () {
      renderList(searchInput.value);
    });
    searchWrap.appendChild(searchInput);

    listEl = document.createElement("ul");
    listEl.className = "am2-outline-list";

    panel.appendChild(header);
    panel.appendChild(searchWrap);
    panel.appendChild(listEl);

    root.appendChild(toggleBtn);
    root.appendChild(panel);
    document.body.appendChild(root);

    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!isOpen);
    });

    if (typeof window.ResizeObserver === "function") {
      var btnRo = new window.ResizeObserver(function () {
        syncReservedWidth();
      });
      btnRo.observe(toggleBtn);
    }

    panel.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  }

  function setOpen(next) {
    isOpen = !!next;
    if (!panel || !toggleBtn) return;
    panel.classList.toggle("is-open", isOpen);
    toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      updateActiveHeading();
      var activeLink = listEl.querySelector(".am2-outline-link.is-active");
      if (activeLink && typeof activeLink.scrollIntoView === "function") {
        activeLink.scrollIntoView({ block: "nearest" });
      }
      if (headings.length >= 6 && searchInput) {
        setTimeout(function () {
          try {
            searchInput.focus({ preventScroll: true });
          } catch (err) {
            // ignore
          }
        }, 40);
      }
    }
  }

  function collectHeadings() {
    var container = document.getElementById("content") || document.querySelector(".mdx-content");
    if (!container) return [];
    var nodes = container.querySelectorAll("h2, h3");
    var result = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var text = extractHeadingText(el);
      if (!text) continue;
      var level = el.tagName === "H3" ? 3 : 2;
      result.push({
        el: el,
        id: el.id || "",
        text: text,
        level: level,
      });
    }
    return result;
  }

  function scrollToHeading(item) {
    if (!item || !item.el) return;
    var offset = 92;
    var rect = item.el.getBoundingClientRect();
    var targetTop = window.scrollY + rect.top - offset;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    if (item.id && history && typeof history.replaceState === "function") {
      try {
        history.replaceState(null, "", "#" + encodeURIComponent(item.id));
      } catch (err) {
        // ignore
      }
    }
    setOpen(false);
  }

  function renderList(filterText) {
    if (!listEl) return;
    var keyword = (filterText || "").trim().toLowerCase();
    listEl.innerHTML = "";
    var matched = 0;

    for (var i = 0; i < headings.length; i++) {
      var item = headings[i];
      if (keyword && item.text.toLowerCase().indexOf(keyword) === -1) continue;
      matched++;

      var li = document.createElement("li");
      li.className = "am2-outline-item";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "am2-outline-link";
      btn.setAttribute("data-level", String(item.level));
      btn.setAttribute("data-index", String(i));
      btn.title = item.text;
      btn.textContent = item.text;
      (function (targetItem) {
        btn.addEventListener("click", function () {
          scrollToHeading(targetItem);
        });
      })(item);

      li.appendChild(btn);
      listEl.appendChild(li);
    }

    if (matched === 0) {
      var empty = document.createElement("li");
      empty.className = "am2-outline-empty";
      empty.textContent = keyword ? "没有匹配的标题" : "本页暂无目录";
      listEl.appendChild(empty);
    }

    updateActiveHeading();
  }

  function updateActiveHeading() {
    if (!listEl || headings.length === 0) return;
    var activeIdx = 0;
    var threshold = 120;
    for (var i = 0; i < headings.length; i++) {
      var rect = headings[i].el.getBoundingClientRect();
      if (rect.top <= threshold) {
        activeIdx = i;
      } else {
        break;
      }
    }
    var links = listEl.querySelectorAll(".am2-outline-link");
    for (var j = 0; j < links.length; j++) {
      var idx = Number(links[j].getAttribute("data-index"));
      links[j].classList.toggle("is-active", idx === activeIdx);
    }
  }

  function syncSidebarEdge() {
    if (sidebarCollapsed) return;
    var sb = document.getElementById("sidebar");
    if (!sb) return;
    var rect = sb.getBoundingClientRect();
    if (rect && rect.width > 100) {
      document.documentElement.style.setProperty("--am2-sidebar-edge", Math.round(rect.right) + "px");
    }
  }

  function syncReservedWidth() {
    syncSidebarEdge();
    if (!root || !toggleBtn || root.getAttribute("data-empty") === "true") {
      document.documentElement.style.setProperty("--am2-outline-reserved", "0px");
      return;
    }
    var rect = toggleBtn.getBoundingClientRect();
    var w = rect && rect.width ? Math.ceil(rect.width) : 92;
    document.documentElement.style.setProperty("--am2-outline-reserved", w + 8 + "px");
  }

  function rebuild(force) {
    ensureUI();
    var nextHeadings = collectHeadings();
    var sig =
      window.location.pathname +
      "|" +
      nextHeadings
        .map(function (h) {
          return h.level + ":" + h.id + ":" + h.text;
        })
        .join("||");

    if (!force && sig === lastSignature) {
      syncReservedWidth();
      return;
    }
    var pathChanged = lastSignature.split("|")[0] !== window.location.pathname;
    lastSignature = sig;
    headings = nextHeadings;

    if (headings.length === 0) {
      root.setAttribute("data-empty", "true");
      setOpen(false);
      syncReservedWidth();
      return;
    }

    root.setAttribute("data-empty", "false");
    if (badgeEl) badgeEl.textContent = String(headings.length);
    if (pathChanged) {
      if (searchInput) searchInput.value = "";
      setOpen(false);
    }
    renderList(searchInput ? searchInput.value : "");
    window.requestAnimationFrame(syncReservedWidth);
  }

  function scheduleRebuild() {
    if (rebuildTimer) clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(function () {
      rebuild(false);
    }, 120);
  }

  function init() {
    ensureUI();
    rebuild(true);

    document.addEventListener("click", function () {
      if (isOpen) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) {
        setOpen(false);
        return;
      }
      if (
        e.key === "[" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        window.innerWidth >= 1024
      ) {
        var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
        if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) {
          return;
        }
        applySidebarState(!sidebarCollapsed, true);
      }
    });

    window.addEventListener(
      "scroll",
      function () {
        if (scrollRaf) return;
        scrollRaf = window.requestAnimationFrame(function () {
          scrollRaf = null;
          updateActiveHeading();
        });
      },
      { passive: true }
    );

    window.addEventListener("popstate", scheduleRebuild);
    window.addEventListener("resize", syncReservedWidth);

    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var t = mutations[i].target;
        if ((root && root.contains(t)) || (sidebarToggleBtn && sidebarToggleBtn.contains(t))) continue;
        scheduleRebuild();
        return;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // 兜底监听 SPA 路由切换
    var prevPath = window.location.pathname;
    setInterval(function () {
      if (window.location.pathname !== prevPath) {
        prevPath = window.location.pathname;
        scheduleRebuild();
      }
    }, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
