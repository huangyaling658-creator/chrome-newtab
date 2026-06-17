// ========== Data ==========
var DEFAULT_DATA = {
  categories: [
    { cn: "自媒体运营", en: "Social Media" },
    { cn: "常用工具", en: "Creative Tools" },
    { cn: "学习资源", en: "Resources" }
  ],
  sites: [
    // 自媒体运营
    { name: "小红书",     url: "https://www.xiaohongshu.com", letter: "红", cat: 0 },
    { name: "B站",        url: "https://www.bilibili.com",    letter: "B",  cat: 0 },
    { name: "Twitter",    url: "https://x.com",               letter: "X",  cat: 0 },
    { name: "YouTube",    url: "https://www.youtube.com",     letter: "Y",  cat: 0 },
    { name: "公众号后台", url: "https://mp.weixin.qq.com",    letter: "微", cat: 0 },
    { name: "小宇宙后台", url: "https://podcaster.xiaoyuzhoufm.com", letter: "播", cat: 0 },
    // 常用工具
    { name: "Suno",       url: "https://suno.com",            letter: "S",  cat: 1 },
    { name: "豆包",       url: "https://www.doubao.com",      letter: "豆", cat: 1 },
    { name: "即梦",       url: "https://jimeng.jianying.com", letter: "梦", cat: 1 },
    { name: "Gemini",     url: "https://gemini.google.com",   letter: "G",  cat: 1 },
    { name: "ChatGPT",    url: "https://chatgpt.com",         letter: "G",  cat: 1 },
    // 学习资源
    { name: "Claude",     url: "https://claude.ai",           letter: "C",  cat: 2 },
    { name: "GitHub",     url: "https://github.com",          letter: "G",  cat: 2 },
    { name: "微信读书",   url: "https://weread.qq.com",       letter: "读", cat: 2 },
  ]
};

function getData() {
  try {
    var saved = localStorage.getItem("dashboard_v5");
    if (saved) return JSON.parse(saved);
  } catch(e) {}
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveData(data) {
  localStorage.setItem("dashboard_v5", JSON.stringify(data));
}

// ========== Clock ==========
function tick() {
  var now = new Date();
  document.getElementById("clock").textContent =
    String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  var days = ["星期日","星期一","星期二","星期三","星期四","星期五","星期六"];
  document.getElementById("date").textContent =
    now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日  " + days[now.getDay()];
}
tick();
setInterval(tick, 1000);

// ========== Search ==========
document.getElementById("searchInput").addEventListener("keydown", function(e) {
  if (e.key !== "Enter") return;
  var q = this.value.trim();
  if (!q) return;
  if (/^https?:\/\//.test(q) || /^[\w.-]+\.\w{2,}/.test(q)) {
    location.href = q.startsWith("http") ? q : "https://" + q;
  } else {
    location.href = "https://www.google.com/search?q=" + encodeURIComponent(q);
  }
});

// ========== Bookmarks Bar ==========
var activeDropdown = null;

function closeAllDropdowns() {
  document.querySelectorAll(".bm-dropdown.open").forEach(function(d) {
    d.classList.remove("open");
  });
  activeDropdown = null;
}

function buildDropdownItems(children, dropdown) {
  children.forEach(function(child) {
    if (child.url) {
      var a = document.createElement("a");
      a.className = "bm-item";
      a.href = child.url;
      try {
        var cfav = "https://www.google.com/s2/favicons?sz=16&domain=" + encodeURIComponent(new URL(child.url).hostname);
        a.innerHTML = '<img class="bm-icon" src="' + cfav + '" alt=""> ' + child.title;
      } catch(e) {
        a.textContent = child.title;
      }
      dropdown.appendChild(a);
    } else if (child.children && child.children.length > 0) {
      var sub = document.createElement("div");
      sub.className = "bm-subfolder";
      sub.innerHTML = '<span class="folder-icon">📁</span> ' + child.title + ' ▸';

      var subDrop = document.createElement("div");
      subDrop.className = "bm-dropdown";
      buildDropdownItems(child.children, subDrop);

      sub.addEventListener("click", function(ev) {
        ev.stopPropagation();
        var rect = sub.getBoundingClientRect();
        subDrop.style.left = rect.right + "px";
        subDrop.style.top = rect.top + "px";

        var wasOpen = subDrop.classList.contains("open");
        // Close sibling dropdowns
        dropdown.querySelectorAll(".bm-dropdown.open").forEach(function(d) { d.classList.remove("open"); });
        if (!wasOpen) subDrop.classList.add("open");
      });

      sub.appendChild(subDrop);
      dropdown.appendChild(sub);
    }
  });
}

function renderBookmarks() {
  if (typeof chrome === "undefined" || !chrome.bookmarks) return;

  chrome.bookmarks.getTree(function(tree) {
    var bar = document.getElementById("bookmarksBar");
    bar.innerHTML = "";
    var bookmarkBar = tree[0] && tree[0].children && tree[0].children[0];
    if (!bookmarkBar || !bookmarkBar.children) return;

    bookmarkBar.children.forEach(function(node) {
      if (node.url) {
        var a = document.createElement("a");
        a.className = "bm-item";
        a.href = node.url;
        try {
          var favicon = "https://www.google.com/s2/favicons?sz=16&domain=" + encodeURIComponent(new URL(node.url).hostname);
          a.innerHTML = '<img class="bm-icon" src="' + favicon + '" alt=""> ' + node.title;
        } catch(e) {
          a.textContent = node.title;
        }
        bar.appendChild(a);
      } else if (node.children) {
        var folder = document.createElement("div");
        folder.className = "bm-folder";
        folder.innerHTML = '<span class="folder-icon">📁</span> ' + node.title;

        var dropdown = document.createElement("div");
        dropdown.className = "bm-dropdown";
        buildDropdownItems(node.children, dropdown);

        folder.addEventListener("click", function(ev) {
          ev.stopPropagation();
          var rect = folder.getBoundingClientRect();

          if (activeDropdown === dropdown) {
            closeAllDropdowns();
            return;
          }

          closeAllDropdowns();
          dropdown.style.left = rect.left + "px";
          dropdown.style.top = rect.bottom + 4 + "px";
          dropdown.classList.add("open");
          activeDropdown = dropdown;
        });

        document.body.appendChild(dropdown);
        bar.appendChild(folder);
      }
    });
  });
}

// Close dropdowns when clicking elsewhere
document.addEventListener("click", function() {
  closeAllDropdowns();
});

renderBookmarks();

// ========== Render Columns ==========
function render() {
  var data = getData();
  var container = document.getElementById("columns");
  container.innerHTML = "";

  data.categories.forEach(function(cat, catIdx) {
    var catCn = cat.cn || cat;
    var catEn = cat.en || "";
    var col = document.createElement("div");
    col.className = "column";

    var header = document.createElement("div");
    header.className = "col-header";
    header.innerHTML = '<span class="col-title-cn">' + catCn + '</span><span class="col-title-en">' + catEn + '</span>';
    col.appendChild(header);

    var sites = data.sites.filter(function(s) { return s.cat === catIdx; });

    sites.forEach(function(site) {
      var globalIdx = data.sites.indexOf(site);
      var card = document.createElement("a");
      card.className = "card";
      card.href = site.url;
      card.innerHTML =
        '<div class="card-icon">' + (site.letter || site.name[0]) + '</div>' +
        '<div class="card-info">' +
          '<div class="card-name">' + site.name + '</div>' +
          '<div class="card-url">' + site.url.replace(/^https?:\/\//, "") + '</div>' +
        '</div>' +
        '<div class="card-actions">' +
          '<button class="edit-btn" title="编辑">✏️</button>' +
          '<button class="del-btn" title="删除">✕</button>' +
        '</div>';

      card.querySelector(".edit-btn").addEventListener("click", function(ev) {
        ev.preventDefault();
        ev.stopPropagation();
        openEdit(globalIdx);
      });
      card.querySelector(".del-btn").addEventListener("click", function(ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (confirm("删除「" + site.name + "」？")) {
          var d = getData();
          d.sites.splice(globalIdx, 1);
          saveData(d);
          render();
        }
      });

      col.appendChild(card);
    });

    container.appendChild(col);
  });
}

// ========== Edit ==========
var editIdx = -1;

document.getElementById("addBtnFixed").addEventListener("click", function() {
  openEdit(-1);
});

function openEdit(idx) {
  editIdx = idx;
  document.getElementById("editTitle").textContent = idx >= 0 ? "编辑网站" : "添加网站";

  if (idx >= 0) {
    var site = getData().sites[idx];
    document.getElementById("editName").value = site.name;
    document.getElementById("editUrl").value = site.url;
    document.getElementById("editCategory").value = String(site.cat || 0);
  } else {
    document.getElementById("editName").value = "";
    document.getElementById("editUrl").value = "";
    document.getElementById("editCategory").value = "0";
  }

  document.getElementById("editOverlay").classList.add("active");
  setTimeout(function() { document.getElementById("editName").focus(); }, 100);
}

function closeEdit() {
  document.getElementById("editOverlay").classList.remove("active");
  editIdx = -1;
}

function saveEdit() {
  var name = document.getElementById("editName").value.trim();
  var url = document.getElementById("editUrl").value.trim();
  var cat = parseInt(document.getElementById("editCategory").value);
  if (!name || !url) return;
  if (!/^https?:\/\//.test(url)) url = "https://" + url;

  var data = getData();
  var entry = { name: name, url: url, letter: name[0], cat: cat };

  if (editIdx >= 0) {
    data.sites[editIdx] = entry;
  } else {
    data.sites.push(entry);
  }

  saveData(data);
  closeEdit();
  render();
}

document.getElementById("editOverlay").addEventListener("click", function(e) {
  if (e.target === this) closeEdit();
});

document.getElementById("cancelBtn").addEventListener("click", closeEdit);
document.getElementById("saveBtn").addEventListener("click", saveEdit);

document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") closeEdit();
});

render();
