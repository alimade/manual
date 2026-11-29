(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__am2CsvSheetInitialized) return;
  window.__am2CsvSheetInitialized = true;

  var csvCache = {};
  var scanTimer = null;

  function colIndexToLetters(idx) {
    var s = "";
    var n = idx;
    while (n >= 0) {
      s = String.fromCharCode((n % 26) + 65) + s;
      n = Math.floor(n / 26) - 1;
    }
    return s;
  }

  function parseCSV(text) {
    if (!text) return [];
    if (text.charCodeAt(0) === 0xfeff) {
      text = text.slice(1);
    }
    var rows = [];
    var row = [];
    var field = "";
    var inQuotes = false;
    var i = 0;
    var len = text.length;

    while (i < len) {
      var ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < len && text[i + 1] === '"') {
            field += '"';
            i += 2;
            continue;
          }
          inQuotes = false;
          i++;
          continue;
        }
        field += ch;
        i++;
        continue;
      }

      if (ch === '"') {
        inQuotes = true;
        i++;
      } else if (ch === ",") {
        row.push(field);
        field = "";
        i++;
      } else if (ch === "\r" || ch === "\n") {
        row.push(field);
        field = "";
        if (ch === "\r" && i + 1 < len && text[i + 1] === "\n") i++;
        if (row.some(function (cell) { return cell.trim() !== ""; })) {
          rows.push(row);
        }
        row = [];
        i++;
      } else {
        field += ch;
        i++;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      if (row.some(function (cell) { return cell.trim() !== ""; })) {
        rows.push(row);
      }
    }

    // 去除表头末尾多余的空列
    if (rows.length > 0) {
      var header = rows[0];
      var colCount = header.length;
      while (colCount > 1 && header[colCount - 1].trim() === "") {
        colCount--;
      }
      for (var r = 0; r < rows.length; r++) {
        if (rows[r].length > colCount) {
          rows[r] = rows[r].slice(0, colCount);
        } else {
          while (rows[r].length < colCount) rows[r].push("");
        }
      }
    }
    return rows;
  }

  function isNumeric(val) {
    if (val === "" || val === null || val === undefined) return false;
    return /^-?\d+(\.\d+)?$/.test(String(val).trim());
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      // ignore
    }
    ta.remove();
    if (onDone) onDone();
  }

  function downloadCsvBlob(rawText, filename) {
    var clean = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
    var blob = new Blob(["\uFEFF" + clean], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename || "data.csv";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      a.remove();
      URL.revokeObjectURL(url);
    }, 200);
  }

  function lookupEmbeddedCsv(src) {
    if (!window.__AM2_CSV_DATA) return null;
    if (window.__AM2_CSV_DATA[src]) return window.__AM2_CSV_DATA[src];
    var base = src.split("/").pop();
    if (base && window.__AM2_CSV_DATA[base]) return window.__AM2_CSV_DATA[base];
    return null;
  }

  function renderSpreadsheet(host, rawText, srcUrl) {
    var rows = parseCSV(rawText);
    if (rows.length === 0) {
      host.innerHTML = '<div class="am2-sheet-state">CSV 文件为空。</div>';
      return;
    }

    var headers = rows[0];
    var dataRows = rows.slice(1).map(function (cells, idx) {
      return { origIndex: idx + 1, cells: cells };
    });

    var titleText = host.getAttribute("data-title") || srcUrl.split("/").pop();
    var downloadName = host.getAttribute("data-filename") || srcUrl.split("/").pop();
    var freezeCols = parseInt(host.getAttribute("data-freeze-cols") || "2", 10);
    if (isNaN(freezeCols) || freezeCols < 0) freezeCols = 0;
    var maxHeight = parseInt(host.getAttribute("data-max-height") || "620", 10);

    var sortCol = -1;
    var sortDir = 0; // 0 = default, 1 = asc, -1 = desc
    var filterKeyword = "";
    var activeCellEl = null;

    host.innerHTML = "";
    host.classList.add("am2-sheet-wrap", "not-prose");

    // 顶部工具条
    var toolbar = document.createElement("div");
    toolbar.className = "am2-sheet-toolbar";

    var leftGroup = document.createElement("div");
    leftGroup.className = "am2-sheet-title-group";
    var titleEl = document.createElement("span");
    titleEl.className = "am2-sheet-title";
    titleEl.innerHTML =
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
      '<rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.8"></rect>' +
      '<line x1="1.75" y1="6" x2="14.25" y2="6"></line>' +
      '<line x1="6" y1="6" x2="6" y2="13.75"></line>' +
      '<line x1="10.25" y1="6" x2="10.25" y2="13.75"></line>' +
      '<line x1="1.75" y1="9.8" x2="14.25" y2="9.8"></line>' +
      "</svg>" +
      "<span></span>";
    titleEl.querySelector("span").textContent = titleText;

    var metaEl = document.createElement("span");
    metaEl.className = "am2-sheet-meta";
    leftGroup.appendChild(titleEl);
    leftGroup.appendChild(metaEl);

    var rightGroup = document.createElement("div");
    rightGroup.className = "am2-sheet-actions";

    var searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "am2-sheet-search";
    searchInput.placeholder = "筛选行（名称 / 编号 / 任意列）...";
    searchInput.setAttribute("aria-label", "筛选表格内容");

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "am2-sheet-btn";
    copyBtn.textContent = "复制 CSV";
    copyBtn.addEventListener("click", function () {
      copyText(rawText, function () {
        var prev = copyBtn.textContent;
        copyBtn.textContent = "已复制 ✓";
        copyBtn.classList.add("is-success");
        setTimeout(function () {
          copyBtn.textContent = prev;
          copyBtn.classList.remove("is-success");
        }, 1400);
      });
    });

    var dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "am2-sheet-btn am2-sheet-btn-primary";
    dlBtn.innerHTML =
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 2.5v7.5"></path>' +
      '<polyline points="4.75 7.25 8 10.5 11.25 7.25"></polyline>' +
      '<path d="M2.5 12.75h11"></path>' +
      "</svg><span>下载 CSV</span>";
    dlBtn.addEventListener("click", function () {
      downloadCsvBlob(rawText, downloadName);
    });

    rightGroup.appendChild(searchInput);
    rightGroup.appendChild(copyBtn);
    rightGroup.appendChild(dlBtn);

    toolbar.appendChild(leftGroup);
    toolbar.appendChild(rightGroup);

    // 公式栏 / 状态栏（展示选中单元格坐标与值）
    var formulaBar = document.createElement("div");
    formulaBar.className = "am2-sheet-formula";
    var cellRefEl = document.createElement("span");
    cellRefEl.className = "am2-sheet-cell-ref";
    cellRefEl.textContent = "只读";
    var cellValEl = document.createElement("span");
    cellValEl.className = "am2-sheet-cell-val";
    cellValEl.textContent = "点击任意单元格查看坐标与内容，双击可复制单元格值，点击列头可排序";
    formulaBar.appendChild(cellRefEl);
    formulaBar.appendChild(cellValEl);

    // 滚动视口
    var scroller = document.createElement("div");
    scroller.className = "am2-sheet-scroller";
    if (!isNaN(maxHeight) && maxHeight > 200) {
      scroller.style.maxHeight = maxHeight + "px";
    }

    var table = document.createElement("table");
    table.className = "am2-sheet-table";

    var thead = document.createElement("thead");
    // 第 1 行为 Excel 字母列标（A, B, C...）
    var letterTr = document.createElement("tr");
    letterTr.className = "am2-sheet-letters";
    var cornerTh = document.createElement("th");
    cornerTh.className = "am2-sheet-rownum am2-sheet-corner";
    cornerTh.textContent = "";
    letterTr.appendChild(cornerTh);

    for (var c = 0; c < headers.length; c++) {
      var lth = document.createElement("th");
      lth.textContent = colIndexToLetters(c);
      if (c < freezeCols) {
        lth.setAttribute("data-freeze-col", String(c));
      }
      letterTr.appendChild(lth);
    }
    thead.appendChild(letterTr);

    // 第 2 行为字段名列头（支持点击排序）
    var headerTr = document.createElement("tr");
    headerTr.className = "am2-sheet-headers";
    var numHeadTh = document.createElement("th");
    numHeadTh.className = "am2-sheet-rownum";
    numHeadTh.textContent = "#";
    headerTr.appendChild(numHeadTh);

    var headerThs = [];
    for (var hc = 0; hc < headers.length; hc++) {
      var hth = document.createElement("th");
      hth.setAttribute("data-col", String(hc));
      if (hc < freezeCols) {
        hth.setAttribute("data-freeze-col", String(hc));
      }
      var hSpan = document.createElement("span");
      hSpan.className = "am2-sheet-th-label";
      hSpan.textContent = headers[hc];
      var sortSpan = document.createElement("span");
      sortSpan.className = "am2-sheet-sort-ind";
      hth.appendChild(hSpan);
      hth.appendChild(sortSpan);

      (function (colIdx) {
        hth.addEventListener("click", function () {
          if (sortCol !== colIdx) {
            sortCol = colIdx;
            sortDir = 1;
          } else if (sortDir === 1) {
            sortDir = -1;
          } else {
            sortCol = -1;
            sortDir = 0;
          }
          renderBody();
        });
      })(hc);

      headerThs.push(hth);
      headerTr.appendChild(hth);
    }
    thead.appendChild(headerTr);

    var tbody = document.createElement("tbody");
    table.appendChild(thead);
    table.appendChild(tbody);
    scroller.appendChild(table);

    // 底部参考与下载说明条
    var footer = document.createElement("div");
    footer.className = "am2-sheet-footer";
    var footerLeft = document.createElement("span");
    footerLeft.appendChild(document.createTextNode("数据源："));
    var footerDl = document.createElement("a");
    footerDl.href = "#";
    footerDl.textContent = downloadName;
    footerDl.addEventListener("click", function (e) {
      e.preventDefault();
      downloadCsvBlob(rawText, downloadName);
    });
    footerLeft.appendChild(footerDl);
    footerLeft.appendChild(document.createTextNode("（UTF-8 带 BOM，Excel 双击打开无乱码）"));
    var footerRight = document.createElement("span");
    footerRight.className = "am2-sheet-footer-tip";
    footerRight.textContent = "横向滚动可查看全部 " + headers.length + " 列";
    footer.appendChild(footerLeft);
    footer.appendChild(footerRight);

    host.appendChild(toolbar);
    host.appendChild(formulaBar);
    host.appendChild(scroller);
    host.appendChild(footer);

    function applyFreezeOffsets() {
      if (freezeCols <= 0) return;
      var left = numHeadTh.getBoundingClientRect().width || 44;
      for (var fc = 0; fc < freezeCols && fc < headerThs.length; fc++) {
        var colSelector = '[data-freeze-col="' + fc + '"]';
        var els = table.querySelectorAll(colSelector);
        for (var k = 0; k < els.length; k++) {
          els[k].style.left = Math.round(left) + "px";
          els[k].classList.add("am2-sheet-frozen");
          if (fc === freezeCols - 1) {
            els[k].classList.add("am2-sheet-frozen-last");
          }
        }
        left += headerThs[fc].getBoundingClientRect().width || 80;
      }
    }

    function renderBody() {
      var kw = filterKeyword.trim().toLowerCase();
      var list = dataRows.filter(function (r) {
        if (!kw) return true;
        for (var ci = 0; ci < r.cells.length; ci++) {
          if (r.cells[ci].toLowerCase().indexOf(kw) !== -1) return true;
        }
        return false;
      });

      if (sortCol >= 0 && sortDir !== 0) {
        list = list.slice().sort(function (a, b) {
          var va = (a.cells[sortCol] || "").trim();
          var vb = (b.cells[sortCol] || "").trim();
          if (isNumeric(va) && isNumeric(vb)) {
            return (parseFloat(va) - parseFloat(vb)) * sortDir;
          }
          return va.localeCompare(vb, "zh-Hans-CN") * sortDir;
        });
      }

      for (var hi = 0; hi < headerThs.length; hi++) {
        var ind = headerThs[hi].querySelector(".am2-sheet-sort-ind");
        if (hi === sortCol && sortDir === 1) {
          ind.textContent = "▲";
          headerThs[hi].classList.add("is-sorted");
        } else if (hi === sortCol && sortDir === -1) {
          ind.textContent = "▼";
          headerThs[hi].classList.add("is-sorted");
        } else {
          ind.textContent = "";
          headerThs[hi].classList.remove("is-sorted");
        }
      }

      if (kw) {
        metaEl.textContent = "匹配 " + list.length + " / " + dataRows.length + " 行 · " + headers.length + " 列";
      } else {
        metaEl.textContent = dataRows.length + " 行 · " + headers.length + " 列";
      }

      tbody.innerHTML = "";
      activeCellEl = null;

      if (list.length === 0) {
        var emptyTr = document.createElement("tr");
        var emptyTd = document.createElement("td");
        emptyTd.colSpan = headers.length + 1;
        emptyTd.className = "am2-sheet-empty-row";
        emptyTd.textContent = "没有匹配的数据行";
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
        return;
      }

      var frag = document.createDocumentFragment();
      for (var ri = 0; ri < list.length; ri++) {
        var rowObj = list[ri];
        var tr = document.createElement("tr");

        var numTd = document.createElement("td");
        numTd.className = "am2-sheet-rownum";
        numTd.textContent = String(rowObj.origIndex);
        tr.appendChild(numTd);

        for (var cj = 0; cj < headers.length; cj++) {
          var td = document.createElement("td");
          var val = rowObj.cells[cj] || "";
          td.textContent = val;
          if (isNumeric(val)) {
            td.classList.add("is-num");
          }
          if (cj < freezeCols) {
            td.setAttribute("data-freeze-col", String(cj));
          }

          (function (cellTd, rNum, cIdx, cVal) {
            cellTd.addEventListener("click", function () {
              if (activeCellEl) activeCellEl.classList.remove("is-selected");
              activeCellEl = cellTd;
              cellTd.classList.add("is-selected");
              var coord = colIndexToLetters(cIdx) + rNum;
              cellRefEl.textContent = coord;
              cellValEl.textContent =
                headers[cIdx] + " = " + (cVal === "" ? "(空)" : cVal);
            });
            cellTd.addEventListener("dblclick", function () {
              if (cVal === "") return;
              copyText(cVal, function () {
                cellValEl.textContent = "已复制单元格：" + cVal;
              });
            });
          })(td, rowObj.origIndex, cj, val);

          tr.appendChild(td);
        }
        frag.appendChild(tr);
      }

      tbody.appendChild(frag);
      window.requestAnimationFrame(applyFreezeOffsets);
    }

    searchInput.addEventListener("input", function () {
      filterKeyword = searchInput.value || "";
      renderBody();
    });

    renderBody();
  }

  function hydrateOne(host) {
    var src = host.getAttribute("data-csv");
    if (!src) return;
    if (host.getAttribute("data-csv-loaded") === src) return;

    var embedded = lookupEmbeddedCsv(src);
    if (embedded) {
      host.setAttribute("data-csv-loaded", src);
      csvCache[src] = embedded;
      renderSpreadsheet(host, embedded, src);
      return;
    }

    if (csvCache[src]) {
      host.setAttribute("data-csv-loaded", src);
      renderSpreadsheet(host, csvCache[src], src);
      return;
    }

    // 若内置数据脚本尚未执行完，稍等一个短周期再尝试远程 fetch
    var tries = parseInt(host.getAttribute("data-csv-tries") || "0", 10);
    if (tries < 5 && !/^https?:\/\//i.test(src)) {
      host.setAttribute("data-csv-tries", String(tries + 1));
      if (tries === 0) {
        host.innerHTML = '<div class="am2-sheet-state">正在加载表格数据...</div>';
      }
      setTimeout(function () {
        if (document.body.contains(host)) hydrateOne(host);
      }, 150);
      return;
    }

    host.setAttribute("data-csv-loaded", src);
    host.innerHTML = '<div class="am2-sheet-state">正在加载表格数据...</div>';

    fetch(src)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
      })
      .then(function (text) {
        csvCache[src] = text;
        if (document.body.contains(host)) {
          renderSpreadsheet(host, text, src);
        }
      })
      .catch(function (err) {
        host.removeAttribute("data-csv-loaded");
        host.innerHTML =
          '<div class="am2-sheet-state is-error">数据加载失败（' +
          (err && err.message ? err.message : "网络错误") +
          "）。</div>";
      });
  }

  function scanAll() {
    var hosts = document.querySelectorAll("[data-csv]");
    for (var i = 0; i < hosts.length; i++) {
      hydrateOne(hosts[i]);
    }
  }

  function scheduleScan() {
    if (scanTimer) clearTimeout(scanTimer);
    scanTimer = setTimeout(scanAll, 100);
  }

  function init() {
    scanAll();
    window.addEventListener("am2-csv-ready", scanAll);
    window.addEventListener("popstate", scheduleScan);
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var t = mutations[i].target;
        if (t && t.closest && t.closest(".am2-sheet-wrap")) continue;
        scheduleScan();
        return;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
