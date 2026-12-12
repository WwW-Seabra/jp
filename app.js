/* 日本語 — 一个人的日语学习 App（v2）
 * 学习流程：教学卡认识新词 → 选择练习 → 本关结算 → 解锁下一关
 * 数据全部存在本机 localStorage，离线可用，无账号、无广告、无体力。
 */
(function () {
  "use strict";

  var KEY = "nihongo.v1";
  var DAY = 86400000;
  var INTERVALS = [0, 1, 3, 7, 15, 30, 60];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* ---------------- 状态 ---------------- */
  function freshState() {
    return {
      v: 2,
      items: {},
      stats: { lastDay: "", streak: 0, today: 0, total: 0, right: 0 },
      settings: { goal: 20, sound: true },
      kana: { hiragana: true }
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.items) return Object.assign(freshState(), s);
      }
    } catch (e) {}
    return freshState();
  }
  var S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function dayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function ensureToday() {
    var t = dayStr();
    if (S.stats.lastDay === t) return;
    var y = dayStr(new Date(Date.now() - DAY));
    S.stats.streak = S.stats.lastDay === y ? (S.stats.streak || 0) + 1 : 1;
    S.stats.lastDay = t;
    S.stats.today = 0;
    save();
  }
  function itemState(id) {
    if (!S.items[id]) S.items[id] = { box: 0, due: 0, seen: 0, right: 0, wrong: 0 };
    return S.items[id];
  }
  function isSeen(id) {
    var s = S.items[id];
    return !!(s && s.seen > 0);
  }

  /* ---------------- 数据 ---------------- */
  function units() { return window.UNITS; }
  function unitItems(u) {
    var out = [];
    (u.words || []).forEach(function (w) { out.push(Object.assign({ type: "word" }, w)); });
    (u.phrases || []).forEach(function (p) { out.push(Object.assign({ type: "phrase" }, p)); });
    return out;
  }
  function allItems() {
    var out = [];
    units().forEach(function (u) { out = out.concat(unitItems(u)); });
    return out;
  }
  function poolFor(type) {
    if (type === "phrase") {
      return allItems().filter(function (i) { return i.type === "phrase"; });
    }
    if (type === "kana") {
      return window.KANA.map(function (k, i) {
        return { type: "kana", id: "k_" + k.romaji + "_" + i, r: k.r, k: k.k, romaji: k.romaji, row: k.row };
      });
    }
    return allItems().filter(function (i) { return i.type === "word"; });
  }

  /* ---------------- 间隔重复 ---------------- */
  function grade(id, ok) {
    var it = itemState(id);
    it.seen++;
    if (ok) {
      it.right++;
      it.box = Math.min(it.box + 1, INTERVALS.length - 1);
    } else {
      it.wrong++;
      it.box = Math.max(0, it.box - 1);
    }
    it.due = Date.now() + INTERVALS[it.box] * DAY;
    S.stats.total++;
    if (ok) S.stats.right++;
    S.stats.today++;
    save();
  }

  function unitStat(u) {
    var items = unitItems(u), learned = 0;
    items.forEach(function (i) { if (isSeen(i.id)) learned++; });
    return { learned: learned, total: items.length, done: learned === items.length };
  }
  function unitUnlocked(idx) {
    if (idx === 0) return true;
    return unitStat(units()[idx - 1]).done;
  }
  function dueItems() {
    var now = Date.now();
    return allItems().filter(function (i) {
      var s = S.items[i.id];
      return s && s.seen > 0 && s.due <= now;
    });
  }
  function learnedTotal() {
    return allItems().filter(function (i) { return isSeen(i.id); }).length;
  }
  function masteredTotal() {
    return allItems().filter(function (i) {
      var s = S.items[i.id];
      return s && s.box >= 4;
    }).length;
  }

  /* ---------------- 出题 ---------------- */
  function display(it) {
    if (it.type === "kana") return it.r;
    return it.jp === it.kana ? it.jp : it.jp + "（" + it.kana + "）";
  }

  function makeQuestion(it) {
    var s = S.items[it.id];
    var box = s ? s.box : 0;
    var kind;
    if (it.type === "kana") {
      kind = Math.random() < 0.7 ? "kana2romaji" : "romaji2kana";
    } else if (box < 1) {
      kind = "jp2zh";
    } else if (box < 2) {
      kind = "zh2jp";
    } else {
      kind = pick(["zh2jp", "audio", "jp2zh"]);
    }
    if (kind === "audio" && !("speechSynthesis" in window)) kind = "jp2zh";

    var others = poolFor(it.type).filter(function (o) { return o.id !== it.id; });
    shuffle(others);

    var correct, options;
    if (kind === "jp2zh") {
      correct = it.zh;
      options = [correct].concat(others.slice(0, 3).map(function (o) { return o.zh; }));
    } else if (kind === "audio" || kind === "zh2jp") {
      correct = display(it);
      options = [correct].concat(others.slice(0, 3).map(function (o) { return display(o); }));
    } else if (kind === "kana2romaji") {
      correct = it.romaji;
      options = [correct].concat(others.slice(0, 3).map(function (o) { return o.romaji; }));
    } else {
      correct = it.r;
      options = [correct].concat(others.slice(0, 3).map(function (o) { return o.r; }));
    }
    options = options.filter(function (o, i, arr) { return arr.indexOf(o) === i; });
    var guard = 0;
    while (options.length < 4 && guard++ < 40) {
      var extra = pick(others);
      var text = kind === "jp2zh" ? extra.zh : display(extra);
      if (options.indexOf(text) === -1) options.push(text);
    }
    return { item: it, kind: kind, correct: correct, options: shuffle(options.slice(0, 4)) };
  }

  /* ---------------- 语音 ---------------- */
  var jaVoice = null;
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    var vs = window.speechSynthesis.getVoices() || [];
    jaVoice = vs.filter(function (v) { return /^ja/i.test(v.lang); })[0] || null;
  }
  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
  function speak(text, rate) {
    if (!S.settings.sound || !("speechSynthesis" in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP";
      u.rate = rate || 0.85;
      if (jaVoice) u.voice = jaVoice;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function jpOf(it) { return it.kana || it.r || ""; }

  /* ---------------- 界面 ---------------- */
  var main = $("#main");
  var nav = $("#nav");
  var session = null;

  function viewHome() {
    ensureToday();
    var due = dueItems().length;
    var learned = learnedTotal();
    var total = allItems().length;
    var done = S.stats.today >= S.settings.goal;

    var list = units().map(function (u, i) {
      var st = unitStat(u);
      var locked = !unitUnlocked(i);
      var cls = locked ? "locked" : st.done ? "done" : st.learned > 0 ? "current" : "";
      var badge = locked ? "🔒" : st.done ? "✓" : i + 1;
      return (
        '<button class="stage ' + cls + '" data-unit="' + i + '">' +
          '<span class="badge">' + badge + "</span>" +
          '<span class="meta"><b>' + u.emoji + " " + esc(u.name) + "</b>" +
          "<em>" + esc(u.intro) + " · " + (u.words.length + u.phrases.length) + " 项</em></span>" +
          '<span class="pct">' + st.learned + "/" + st.total + "</span>" +
        "</button>"
      );
    }).join("");

    return (
      '<div class="hero ' + (done ? "done" : "") + '">' +
        '<div class="streak">🔥 连胜 ' + (S.stats.streak || 1) + " 天 · 今日 " + S.stats.today + "/" + S.settings.goal + "</div>" +
        "<h1>" + (done ? "今天达标了 🎉" : "继续你的闯关") + "</h1>" +
        '<div class="mini hero-mini"><div style="width:' +
          Math.min(100, Math.round((learned / total) * 100)) + '%"></div></div>' +
        '<p class="muted">已学 ' + learned + " / " + total + " 项（" + units().length + " 关）</p>" +
        (due > 0
          ? '<button class="review" data-act="review">🔁 复习到期的 ' + due + " 项</button>"
          : "") +
      "</div>" +
      '<h2 class="path-title">学习路径</h2>' +
      '<div class="path">' + list + "</div>"
    );
  }

  function viewTeach() {
    var it = session.teach[session.tIdx];
    var n = session.teach.length;
    var progress = Math.round((session.tIdx / n) * 100);
    if (session.spoken !== session.tIdx) {
      session.spoken = session.tIdx;
      setTimeout(function () { speak(jpOf(it)); }, 160);
    }
    return (
      '<div class="qbar"><div class="qfill" style="width:' + progress + '%"></div></div>' +
      '<div class="teach">' +
        '<div class="teach-tip">新词 ' + (session.tIdx + 1) + " / " + n + '　点卡片可以再听一遍</div>' +
        '<div class="teach-card" data-act="speak">' +
          '<div class="teach-jp">' + esc(it.jp) + "</div>" +
          '<div class="teach-kana">' + esc(it.kana) + "</div>" +
          '<div class="teach-roma">' + esc(it.romaji) + "</div>" +
          '<div class="teach-zh">' + esc(it.zh) + "</div>" +
          '<div class="teach-hint">🔊 点一下听发音</div>' +
        "</div>" +
        '<button class="card primary wide" data-act="teach-next">' +
          (session.tIdx + 1 < n ? "记住了，下一个" : "开始练习") +
        "</button>" +
      "</div>"
    );
  }

  function questionHTML(q) {
    var it = q.item;
    var prompt = "";
    if (q.kind === "jp2zh") {
      prompt = '<div class="q-jp' + (it.type === "phrase" ? " q-long" : "") + '">' + esc(it.jp) + "</div>" +
        (it.jp !== it.kana ? '<div class="q-kana">' + esc(it.kana) + "</div>" : "") +
        '<div class="q-ask">是什么意思？</div>';
    } else if (q.kind === "zh2jp") {
      prompt = '<div class="q-zh">' + esc(it.zh) + '</div><div class="q-ask">日语怎么说？</div>';
    } else if (q.kind === "audio") {
      prompt = '<div class="q-ask">听发音，选出对应的句子</div>';
    } else if (q.kind === "kana2romaji") {
      prompt = '<div class="q-jp">' + esc(it.r) + '</div><div class="q-ask">这个假名的读音是？</div>';
    } else {
      prompt = '<div class="q-jp">' + esc(it.romaji) + '</div><div class="q-ask">写成假名是哪个？</div>';
    }
    var opts = q.options.map(function (o, i) {
      return '<button class="choice" data-opt="' + i + '">' + esc(o) + "</button>";
    }).join("");
    var showSpeaker = q.kind !== "zh2jp";
    return (
      '<div class="qbar"><div class="qfill" style="width:' +
        Math.round((session.idx / session.queue.length) * 100) + '%"></div></div>' +
      '<div class="question">' + prompt +
        (showSpeaker ? '<button class="speak-mini" data-act="speak">🔊 听发音</button>' : "") +
      "</div>" +
      '<div class="choices">' + opts + "</div>" +
      '<div class="feedback" id="fb"></div>'
    );
  }

  function viewQuiz() {
    var q = session.queue[session.idx];
    if (session.spoken !== session.idx) {
      session.spoken = session.idx;
      if (q.kind !== "zh2jp") setTimeout(function () { speak(jpOf(q.item)); }, 180);
    }
    return questionHTML(q);
  }

  function viewSummary() {
    var n = session.queue.length;
    var c = session.correct;
    var pct = n ? Math.round((c / n) * 100) : 100;
    var unitDone = session.kind === "unit" && unitStat(units()[session.unit]).done;
    var msg = pct >= 90 ? "很稳，这关的词基本记住了。" : pct >= 70 ? "不错，错的会重新排队复习。" : "有点难，正常——错的明天还会出现。";
    return (
      '<div class="summary">' +
        '<div class="big">' + pct + "%</div>" +
        '<div class="muted">' + c + " / " + n + " 题正确</div>" +
        "<p>" + msg + "</p>" +
        (unitDone ? '<div class="unlock">🔓 下一关已解锁</div>' : "") +
        '<button class="card primary wide" data-act="home">回到学习路径</button>' +
      "</div>"
    );
  }

  function viewKana() {
    var hira = S.kana.hiragana;
    var cells = window.KANA.map(function (k, i) {
      return '<button class="kana" data-kana="' + i + '">' + (hira ? k.r : k.k) + "<em>" + k.romaji + "</em></button>";
    }).join("");
    return (
      '<div class="row between">' +
        "<h2>五十音</h2>" +
        '<div class="seg">' +
          '<button class="' + (hira ? "on" : "") + '" data-act="hira">平假名</button>' +
          '<button class="' + (hira ? "" : "on") + '" data-act="kata">片假名</button>' +
        "</div>" +
      "</div>" +
      '<p class="muted small">点一下听发音。先认平假名，片假名混个眼熟就行。</p>' +
      '<div class="grid5">' + cells + "</div>" +
      '<button class="card primary wide" data-act="kanaquiz">五十音小测（10 题）</button>'
    );
  }

  function viewStats() {
    var learned = learnedTotal();
    var mastered = masteredTotal();
    var acc = S.stats.total ? Math.round((S.stats.right / S.stats.total) * 100) : 0;
    return (
      "<h2>我的进度</h2>" +
      '<div class="stat-grid">' +
        '<div class="stat"><b>' + (S.stats.streak || 0) + "</b><span>连续天数</span></div>" +
        '<div class="stat"><b>' + S.stats.total + "</b><span>累计答题</span></div>" +
        '<div class="stat"><b>' + learned + "</b><span>已学内容</span></div>" +
        '<div class="stat"><b>' + mastered + "</b><span>牢固掌握</span></div>" +
      "</div>" +
      '<p class="muted small">总正确率 ' + acc + "%</p>" +
      "<h2>设置</h2>" +
      '<div class="card flat">' +
        '<label class="line">每日目标' +
          '<select id="goal">' +
            [10, 20, 30, 50].map(function (g) {
              return '<option value="' + g + '"' + (S.settings.goal === g ? " selected" : "") + ">" + g + " 题</option>";
            }).join("") +
          "</select>" +
        "</label>" +
        '<label class="line">发音' +
          '<input type="checkbox" id="sound"' + (S.settings.sound ? " checked" : "") + ">" +
        "</label>" +
      "</div>" +
      '<div class="card flat">' +
        '<button class="linkbtn" data-act="export">导出学习记录（备份）</button>' +
        '<button class="linkbtn" data-act="import">从备份恢复</button>' +
        '<button class="linkbtn danger" data-act="reset">清空全部进度</button>' +
      "</div>" +
      '<p class="muted small">数据只存在这台手机的浏览器里，不上传任何服务器。换手机前记得导出。</p>'
    );
  }

  function render() {
    var route = (location.hash || "#/home").replace("#/", "");
    if (session && route === "unit") {
      if (session.phase === "teach") main.innerHTML = viewTeach();
      else if (session.phase === "quiz") main.innerHTML = viewQuiz();
      else main.innerHTML = viewSummary();
    } else if (route === "kana") {
      main.innerHTML = viewKana();
    } else if (route === "stats") {
      main.innerHTML = viewStats();
    } else {
      main.innerHTML = viewHome();
    }
    var active = route === "unit" ? "home" : route;
    Array.prototype.forEach.call(nav.querySelectorAll("button"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-go") === "#/" + active);
    });
    window.scrollTo(0, 0);
    bind();
  }

  function bind() {
    var g = $("#goal");
    if (g) g.onchange = function () { S.settings.goal = +this.value; save(); render(); };
    var s = $("#sound");
    if (s) s.onchange = function () { S.settings.sound = this.checked; save(); };
  }

  /* ---------------- 流程 ---------------- */
  function startUnit(idx) {
    if (!unitUnlocked(idx)) return;
    ensureToday();
    var items = unitItems(units()[idx]);
    var fresh = items.filter(function (i) { return !isSeen(i.id); });
    session = {
      kind: "unit",
      unit: idx,
      phase: fresh.length ? "teach" : "quiz",
      teach: fresh,
      tIdx: 0,
      queue: buildQueue(items),
      idx: 0,
      correct: 0,
      spoken: -1
    };
    if (location.hash === "#/unit") render();
    else location.hash = "#/unit";
  }

  function buildQueue(items) {
    var due = [], rest = [];
    var now = Date.now();
    items.forEach(function (i) {
      var s = S.items[i.id];
      if (s && s.seen > 0 && s.due <= now) due.push(i);
      else rest.push(i);
    });
    var ordered = due
      .concat(rest.filter(function (i) { return i.type !== "phrase"; }))
      .concat(rest.filter(function (i) { return i.type === "phrase"; }));
    return ordered.map(makeQuestion);
  }

  function startReview() {
    var due = shuffle(dueItems()).slice(0, 10);
    var extra = allItems().filter(function (i) { return !isSeen(i.id); }).slice(0, 6);
    var list = due;
    if (list.length < 6) list = list.concat(extra);
    if (!list.length) return;
    session = {
      kind: "review",
      unit: -1,
      phase: "quiz",
      teach: [],
      queue: list.map(makeQuestion),
      idx: 0,
      correct: 0,
      spoken: -1
    };
    if (location.hash === "#/unit") render();
    else location.hash = "#/unit";
  }

  function startKanaQuiz() {
    var q = shuffle(poolFor("kana")).slice(0, 10);
    session = {
      kind: "kana",
      unit: -1,
      phase: "quiz",
      teach: [],
      queue: q.map(makeQuestion),
      idx: 0,
      correct: 0,
      spoken: -1
    };
    if (location.hash === "#/unit") render();
    else location.hash = "#/unit";
  }

  function answer(btn) {
    if (!session || session.locked || session.phase !== "quiz") return;
    session.locked = true;
    var q = session.queue[session.idx];
    var picked = q.options[+btn.getAttribute("data-opt")];
    var ok = picked === q.correct;
    if (ok) session.correct++;
    grade(q.item.id, ok);
    if (ok) {
      btn.classList.add("correct");
      speak(jpOf(q.item));
      setTimeout(next, 620);
    } else {
      btn.classList.add("wrong");
      Array.prototype.forEach.call(main.querySelectorAll(".choice"), function (c) {
        if (c.textContent === q.correct) c.classList.add("correct");
      });
      var fb = $("#fb");
      fb.className = "feedback show";
      fb.innerHTML =
        "<b>正确答案：" + esc(q.correct) + "</b>" +
        (q.item.romaji ? "<span>" + esc(q.item.jp) + " · " + esc(q.item.romaji) + "</span>" : "") +
        '<button class="nextbtn" data-act="next">继续</button>';
      speak(jpOf(q.item));
    }
  }

  function next() {
    if (!session) return;
    session.locked = false;
    session.spoken = -1;
    session.idx++;
    if (session.idx >= session.queue.length) session.phase = "summary";
    render();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-opt],[data-kana],[data-go],[data-unit]");
    if (!t) return;
    if (t.hasAttribute("data-unit")) return startUnit(+t.getAttribute("data-unit"));
    if (t.hasAttribute("data-opt")) return answer(t);
    if (t.hasAttribute("data-kana")) {
      var k = window.KANA[+t.getAttribute("data-kana")];
      speak(S.kana.hiragana ? k.r : k.k);
      return;
    }
    if (t.hasAttribute("data-go")) {
      session = null;
      location.hash = t.getAttribute("data-go");
      return;
    }
    var act = t.getAttribute("data-act");
    if (act === "teach-next") {
      if (session.tIdx + 1 < session.teach.length) {
        session.tIdx++;
        session.spoken = -1;
        render();
      } else {
        session.phase = "quiz";
        session.idx = 0;
        session.spoken = -1;
        render();
      }
    } else if (act === "speak") {
      if (session && session.phase === "teach") speak(jpOf(session.teach[session.tIdx]));
      else if (session && session.queue[session.idx]) speak(jpOf(session.queue[session.idx].item));
    } else if (act === "next") next();
    else if (act === "home") { session = null; location.hash = "#/home"; }
    else if (act === "review") startReview();
    else if (act === "kanaquiz") startKanaQuiz();
    else if (act === "hira") { S.kana.hiragana = true; save(); render(); }
    else if (act === "kata") { S.kana.hiragana = false; save(); render(); }
    else if (act === "export") exportData();
    else if (act === "import") importData();
    else if (act === "reset") {
      if (confirm("确定清空全部学习进度？这个操作不能撤销。")) {
        S = freshState();
        save();
        render();
      }
    }
  });

  /* ---------------- 备份 ---------------- */
  function exportData() {
    var blob = new Blob([JSON.stringify(S)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nihongo-backup-" + dayStr() + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function importData() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var data = JSON.parse(r.result);
          if (!data.items) throw new Error("bad");
          S = Object.assign(freshState(), data);
          save();
          render();
          alert("恢复成功");
        } catch (err) {
          alert("这个文件读不出来，确认是导出的备份文件吗？");
        }
      };
      r.readAsText(f);
    };
    input.click();
  }

  window.addEventListener("hashchange", function () {
    if (location.hash === "#/unit" && !session) location.hash = "#/home";
    render();
  });

  render();
})();
