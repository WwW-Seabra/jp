/* 日本語 — 一个人的日语学习 App
 * 纯前端：数据存 localStorage，离线可用，无账号无广告。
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
      v: 1,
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

  /* ---------------- 数据 ---------------- */
  function words() {
    return window.WORDS.map(function (w) {
      return { type: "word", id: w.id, jp: w.jp, kana: w.kana, romaji: w.romaji, zh: w.zh, cat: w.cat };
    });
  }
  function kanaList() {
    return window.KANA.map(function (k, i) {
      return { type: "kana", id: "k_" + k.romaji + "_" + i, r: k.r, k: k.k, romaji: k.romaji, row: k.row };
    });
  }
  function poolFor(type) { return type === "kana" ? kanaList() : words(); }

  /* ---------------- 间隔重复 ---------------- */
  function grade(id, ok) {
    var it = itemState(id);
    it.seen++;
    if (ok) {
      it.right++;
      it.box = Math.min(it.box + 1, INTERVALS.length - 1);
    } else {
      it.wrong++;
      it.box = Math.max(0, it.box - 2);
    }
    it.due = Date.now() + INTERVALS[it.box] * DAY;
    S.stats.total++;
    if (ok) S.stats.right++;
    S.stats.today++;
    save();
  }
  function dueCount(type) {
    var now = Date.now();
    return poolFor(type).filter(function (it) {
      var s = S.items[it.id];
      return s && s.seen > 0 && s.due <= now;
    }).length;
  }
  function newCount(type) {
    return poolFor(type).filter(function (it) {
      var s = S.items[it.id];
      return !s || s.seen === 0;
    }).length;
  }
  function learnedCount(type) {
    return poolFor(type).filter(function (it) {
      var s = S.items[it.id];
      return s && s.seen > 0;
    }).length;
  }
  function masteredCount(type) {
    return poolFor(type).filter(function (it) {
      var s = S.items[it.id];
      return s && s.box >= 4;
    }).length;
  }

  /* ---------------- 出题 ---------------- */
  function buildQueue(type, n) {
    var all = poolFor(type);
    var now = Date.now();
    var due = [], fresh = [];
    all.forEach(function (it) {
      var s = S.items[it.id];
      if (!s || s.seen === 0) fresh.push(it);
      else if (s.due <= now) due.push(it);
    });
    shuffle(due); shuffle(fresh);
    var out = [];
    var nDue = Math.min(due.length, Math.max(2, Math.round(n * 0.6)));
    out = out.concat(due.slice(0, nDue));
    out = out.concat(fresh.slice(0, n - out.length));
    if (out.length < n) out = out.concat(due.slice(nDue, nDue + (n - out.length)));
    if (out.length < n) {
      var shuffled = shuffle(all.slice());
      for (var i = 0; out.length < n && i < shuffled.length * 3; i++) out.push(shuffled[i % shuffled.length]);
    }
    return out.slice(0, n);
  }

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
    } else if (box < 2) {
      kind = "jp2zh";
    } else if (box < 3) {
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
    } else if (kind === "zh2jp") {
      correct = display(it);
      options = [correct].concat(others.slice(0, 3).map(function (o) { return display(o); }));
    } else if (kind === "audio") {
      correct = display(it);
      options = [correct].concat(others.slice(0, 3).map(function (o) { return display(o); }));
    } else if (kind === "kana2romaji") {
      correct = it.romaji;
      options = [correct].concat(others.slice(0, 3).map(function (o) { return o.romaji; }));
    } else {
      correct = it.r;
      options = [correct].concat(others.slice(0, 3).map(function (o) { return o.r || o.kana; }));
    }
    options = options.filter(function (o, i, arr) { return arr.indexOf(o) === i; });
    while (options.length < 4) {
      var extra = kind === "jp2zh" ? pick(others).zh : display(pick(others));
      if (options.indexOf(extra) === -1) options.push(extra);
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
  function speak(text) {
    if (!S.settings.sound || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP";
      u.rate = 0.85;
      if (jaVoice) u.voice = jaVoice;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------------- 界面 ---------------- */
  var main = $("#main");
  var nav = $("#nav");
  var session = null;

  function progressPct() {
    return Math.min(100, Math.round((S.stats.today / S.settings.goal) * 100));
  }

  function viewHome() {
    ensureToday();
    var due = dueCount("word");
    var fresh = newCount("word");
    var learned = learnedCount("word");
    var total = window.WORDS.length;
    var pct = progressPct();
    var done = S.stats.today >= S.settings.goal;
    var kanaDue = dueCount("kana");

    return (
      '<div class="hero ' + (done ? "done" : "") + '">' +
        '<div class="streak">🔥 连胜 ' + (S.stats.streak || 1) + " 天</div>" +
        "<h1>" + (done ? "今天达标了 🎉" : "今天学一点") + "</h1>" +
        '<div class="ring" style="--p:' + pct + '"><span>' + S.stats.today + "/" + S.settings.goal + "</span></div>" +
        '<p class="muted">' + (done ? "想继续也可以，多学不吃亏。" : "每天 " + S.settings.goal + " 题，10 分钟就够。") + "</p>" +
      "</div>" +
      '<div class="cards">' +
        '<button class="card primary" data-act="learn">' +
          '<span class="cn">开始学习</span>' +
          '<span class="sub">新词 ' + fresh + " · 待复习 " + due + "</span>" +
        "</button>" +
        '<button class="card" data-act="kana">' +
          '<span class="cn">五十音练习</span>' +
          '<span class="sub">' + (kanaDue > 0 ? "待复习 " + kanaDue : "平假名 · 片假名") + "</span>" +
        "</button>" +
        '<div class="card flat">' +
          '<span class="cn">词库进度</span>' +
          '<div class="mini"><div style="width:' + Math.round((learned / total) * 100) + '%"></div></div>' +
          '<span class="sub">已学 ' + learned + " / " + total + " 个旅行常用词</span>" +
        "</div>" +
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
      '<button class="card primary wide" data-act="kanaquiz">开始五十音小测（10 题）</button>'
    );
  }

  function viewStats() {
    var learned = learnedCount("word");
    var mastered = masteredCount("word");
    var acc = S.stats.total ? Math.round((S.stats.right / S.stats.total) * 100) : 0;
    return (
      "<h2>我的进度</h2>" +
      '<div class="stat-grid">' +
        '<div class="stat"><b>' + (S.stats.streak || 0) + "</b><span>连续天数</span></div>" +
        '<div class="stat"><b>' + S.stats.total + "</b><span>累计答题</span></div>" +
        '<div class="stat"><b>' + learned + "</b><span>已学单词</span></div>" +
        '<div class="stat"><b>' + mastered + "</b><span>牢固掌握</span></div>" +
      "</div>" +
      '<p class="muted small">总正确率 ' + acc + "% · 词库 " + learned + "/" + window.WORDS.length + "</p>" +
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

  function questionHTML(q) {
    var it = q.item;
    var prompt = "";
    if (q.kind === "jp2zh") {
      prompt = '<div class="q-jp">' + esc(it.jp) + "</div>" +
        (it.jp !== it.kana ? '<div class="q-kana">' + esc(it.kana) + "</div>" : "") +
        '<div class="q-ask">这个词是什么意思？</div>';
    } else if (q.kind === "zh2jp") {
      prompt = '<div class="q-zh">' + esc(it.zh) + '</div><div class="q-ask">日语怎么说？</div>';
    } else if (q.kind === "audio") {
      prompt = '<div class="q-ask">听发音，选出对应的词</div>' +
        '<button class="speak" data-act="speak">🔊 再听一次</button>';
    } else if (q.kind === "kana2romaji") {
      prompt = '<div class="q-jp">' + esc(it.r) + '</div><div class="q-ask">这个假名的读音是？</div>';
    } else {
      prompt = '<div class="q-jp">' + esc(it.romaji) + '</div><div class="q-ask">写成假名是哪个？</div>';
    }
    var opts = q.options.map(function (o, i) {
      return '<button class="choice" data-opt="' + i + '">' + esc(o) + "</button>";
    }).join("");
    return (
      '<div class="qbar"><div class="qfill" style="width:' +
        Math.round((session.idx / session.queue.length) * 100) +
        '%"></div></div>' +
      '<div class="question">' + prompt + "</div>" +
      '<div class="choices" id="choices">' + opts + "</div>" +
      '<div class="feedback" id="fb"></div>'
    );
  }

  function viewSession() {
    var q = session.queue[session.idx];
    if (q.kind === "audio" && session.spoken !== session.idx) {
      session.spoken = session.idx;
      setTimeout(function () { speak(q.item.kana || q.item.r); }, 140);
    }
    return questionHTML(q);
  }

  function viewSummary() {
    var n = session.queue.length;
    var c = session.correctCount;
    var pct = Math.round((c / n) * 100);
    var msg = pct >= 90 ? "漂亮，基本都记住了。" : pct >= 70 ? "不错，错的明天会再出现。" : "有点难？没关系，错的会重新排进复习。";
    return (
      '<div class="summary">' +
        '<div class="big">' + pct + "%</div>" +
        '<div class="muted">' + c + " / " + n + " 题正确</div>" +
        "<p>" + msg + "</p>" +
        '<button class="card primary wide" data-act="home">回到首页</button>' +
      "</div>"
    );
  }

  function render() {
    var route = (location.hash || "#/home").replace("#/", "");
    if (session && (route === "session" || route === "summary")) {
      main.innerHTML = route === "summary" ? viewSummary() : viewSession();
    } else if (route === "kana") {
      main.innerHTML = viewKana();
    } else if (route === "stats") {
      main.innerHTML = viewStats();
    } else {
      main.innerHTML = viewHome();
    }
    var active = route === "session" || route === "summary" ? "home" : route;
    Array.prototype.forEach.call(nav.querySelectorAll("button"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-go") === "#/" + active);
    });
    window.scrollTo(0, 0);
    bind();
  }

  function bind() {
    var goalSel = $("#goal");
    if (goalSel) goalSel.onchange = function () { S.settings.goal = +this.value; save(); render(); };
    var snd = $("#sound");
    if (snd) snd.onchange = function () { S.settings.sound = this.checked; save(); };
  }

  /* ---------------- 交互 ---------------- */
  function startSession(type, n) {
    ensureToday();
    session = {
      queue: buildQueue(type, n).map(makeQuestion),
      idx: 0,
      type: type,
      correctCount: 0,
      locked: false,
      spoken: -1
    };
    if (location.hash === "#/session") render();
    else location.hash = "#/session";
  }

  function answer(btn) {
    if (!session || session.locked) return;
    session.locked = true;
    var q = session.queue[session.idx];
    var picked = q.options[+btn.getAttribute("data-opt")];
    var ok = picked === q.correct;
    if (ok) session.correctCount++;
    grade(q.item.id, ok);
    if (ok) {
      btn.classList.add("correct");
      speak(q.item.kana || q.item.r);
      setTimeout(next, 520);
    } else {
      btn.classList.add("wrong");
      Array.prototype.forEach.call(main.querySelectorAll(".choice"), function (c) {
        if (c.textContent === q.correct) c.classList.add("correct");
      });
      var fb = $("#fb");
      fb.className = "feedback show";
      fb.innerHTML =
        "<b>正确答案：" + esc(q.correct) + "</b>" +
        (q.item.romaji ? "<span>读音：" + esc(q.item.romaji) + "</span>" : "") +
        '<button class="nextbtn" data-act="next">继续</button>';
    }
  }

  function next() {
    if (!session) return;
    session.locked = false;
    session.idx++;
    if (session.idx >= session.queue.length) {
      if (location.hash === "#/summary") render();
      else location.hash = "#/summary";
    } else {
      render();
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-opt],[data-kana],[data-go]");
    if (!t) return;
    if (t.hasAttribute("data-opt")) return answer(t);
    if (t.hasAttribute("data-kana")) {
      var k = window.KANA[+t.getAttribute("data-kana")];
      speak(S.kana.hiragana ? k.r : k.k);
      return;
    }
    if (t.hasAttribute("data-go")) {
      location.hash = t.getAttribute("data-go");
      return;
    }
    var act = t.getAttribute("data-act");
    if (act === "learn") startSession("word", Math.min(10, S.settings.goal));
    else if (act === "kanaquiz") startSession("kana", 10);
    else if (act === "kana") location.hash = "#/kana";
    else if (act === "next") next();
    else if (act === "home") { session = null; location.hash = "#/home"; }
    else if (act === "speak" && session) {
      var q = session.queue[session.idx];
      speak(q.item.kana || q.item.r);
    } else if (act === "hira") { S.kana.hiragana = true; save(); render(); }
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

  /* ---------------- 路由 ---------------- */
  window.addEventListener("hashchange", function () {
    if (location.hash === "#/session" && !session) location.hash = "#/home";
    render();
  });

  render();
})();
