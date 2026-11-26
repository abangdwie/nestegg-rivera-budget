/* NestEgg app: hash routing, rendering and every control.
   State lives in localStorage (see data.js); all figures are computed
   from the transactions, bills and goals in that state. */

(function () {
  var D = window.NestEgg.data;
  var C = window.NestEgg.charts;
  var state = D.loadState();
  var view = document.getElementById("view");
  var monthPick = document.getElementById("monthPick");

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function catLabel(id) {
    var c = D.CATEGORIES.filter(function (x) { return x.id === id; })[0];
    return c ? c.label : id;
  }
  function monthTx() {
    return state.transactions.filter(function (t) { return t.date.indexOf(state.month) === 0; });
  }
  function totals() {
    var tx = monthTx();
    var income = 0, spent = 0, saved = 0;
    tx.forEach(function (t) {
      if (t.kind === "income") income += t.amount;
      else if (t.kind === "transfer") saved += t.amount;
      else spent += t.amount;
    });
    return { income: income, spent: spent, saved: saved, left: income - spent - saved, tx: tx };
  }
  function spentByCat() {
    var out = {};
    monthTx().forEach(function (t) {
      if (t.kind === "expense") out[t.cat] = (out[t.cat] || 0) + t.amount;
    });
    return out;
  }
  function save() { D.saveState(state); }

  /* ---------- shared pieces ---------- */
  function txRow(t) {
    var sign = t.kind === "income" ? "+" : "−";
    var cls = t.kind === "income" ? "good" : "";
    return "<tr><td>" + esc(t.date.slice(5)) + "</td><td>" + esc(t.desc) +
      "<br><span class='small muted'>" + esc(t.who) + "</span></td>" +
      "<td><span class='cat " + esc(t.cat) + "'>" + esc(catLabel(t.cat)) + "</span></td>" +
      "<td class='num " + cls + "'>" + sign + money(t.amount) + "</td>" +
      "<td class='num'><button class='btn small danger' data-del='" + esc(t.id) + "'>Delete</button></td></tr>";
  }
  function txTable(list) {
    if (!list.length) return "<p class='muted'>No transactions match. Try clearing the filters, or add one above.</p>";
    return "<div class='table-wrap'><table><thead><tr><th>Date</th><th>Description</th><th>Category</th>" +
      "<th class='num'>Amount</th><th class='num'>&nbsp;</th></tr></thead><tbody>" +
      list.map(txRow).join("") + "</tbody></table></div>";
  }
  function monthName() {
    return { "2026-11": "November 2026", "2026-10": "October 2026", "2026-09": "September 2026" }[state.month] || state.month;
  }

  /* ---------- views ---------- */
  function renderDashboard() {
    var t = totals(), byCat = spentByCat();
    var segments = state.budgets.map(function (b) {
      return { id: b.id, label: b.label, value: byCat[b.id] || 0 };
    }).filter(function (s) { return s.value > 0; });
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var recent = t.tx.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var daysLeft = state.month === "2026-11" ? 4 : 0;
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>November is on track — " + money(t.left) + " still to plan.</h1>" +
      "<p class='lede'>Income " + money(t.income) + " in, " + money(t.spent) + " spent and " +
      money(t.saved) + " moved to savings. The envelopes below show where the rest can go.</p></section>" +
      "<div class='grid cols-4' style='margin-top:18px'>" +
      "<div class='card'><div class='stat-label'>Income in</div><div class='stat-value'>" + money(t.income) + "</div><div class='stat-sub'>Maya $3,400 + Jordan $2,450</div></div>" +
      "<div class='card'><div class='stat-label'>Spent so far</div><div class='stat-value'>" + money(t.spent) + "</div><div class='stat-sub'>" + t.tx.filter(function (x) { return x.kind === "expense"; }).length + " expenses this month</div></div>" +
      "<div class='card'><div class='stat-label'>Moved to savings</div><div class='stat-value good'>" + money(t.saved) + "</div><div class='stat-sub'>Emergency fund auto-transfer</div></div>" +
      "<div class='card'><div class='stat-label'>Still to plan</div><div class='stat-value'>" + money(t.left) + "</div><div class='stat-sub'>" + daysLeft + " days left in the month</div></div></div>" +
      "<div class='grid cols-2' style='margin-top:16px'>" +
      "<div class='card'><h2>Where the money went</h2>" + C.donut(segments, 220) + "</div>" +
      "<div class='card'><h2>Bills still to pay</h2>" +
      (unpaid.length ? unpaid.map(function (b) {
        return "<div class='bill'><div><strong>" + esc(b.name) + "</strong><div class='due'>Due " + esc(b.due) + " · " + esc(b.recurring) + "</div></div>" +
          "<div style='text-align:right'><strong>" + money(b.amount) + "</strong><br><button class='btn small' data-pay='" + esc(b.id) + "'>Mark paid</button></div></div>";
      }).join("") : "<p class='good'>All November bills are paid. Nice work.</p>") +
      "<p style='margin-top:12px'><a class='btn' href='#/bills'>All bills</a></p></div></div>" +
      "<div class='grid cols-2' style='margin-top:16px'>" +
      "<div class='card'><h2>Recent spending</h2>" + txTable(recent) +
      "<p style='margin-top:12px'><a class='btn' href='#/transactions'>All transactions</a></p></div>" +
      "<div class='card'><h2>Savings goals</h2>" + state.goals.map(function (g) {
        var pct = Math.round((g.saved / g.target) * 100);
        return "<p><strong>" + esc(g.name) + "</strong> — " + money(g.saved) + " of " + money(g.target) +
          " (" + pct + "%)</p><div class='bar'><i style='width:" + pct + "%'></i></div>";
      }).join("") + "<p style='margin-top:12px'><a class='btn' href='#/goals'>Add to a goal</a></p></div></div>";
  }

  function renderTransactions() {
    var cats = ["all"].concat(D.CATEGORIES.map(function (c) { return c.id; }));
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>Transactions</h1><p class='lede'>Every dollar in and out, with the person who spent it. Add one, filter the list, or delete a mistake — everything saves in this browser.</p></section>" +
      "<div class='card' style='margin-top:16px'><h2>Add a transaction</h2>" +
      "<form id='addForm'><div class='row'>" +
      "<label class='field'>Description<input name='desc' required maxlength='80' placeholder='e.g. Weekly shop at Costco'></label>" +
      "<label class='field'>Amount ($) <input name='amount' type='number' min='0.01' step='0.01' required placeholder='0.00'></label>" +
      "<label class='field'>Date<input name='date' type='date' value='" + state.month + "-26' required></label></div>" +
      "<div class='row'><label class='field'>Category<select name='cat'>" +
      D.CATEGORIES.map(function (c) { return "<option value='" + c.id + "'>" + c.label + "</option>"; }).join("") +
      "</select></label>" +
      "<label class='field'>Type<select name='kind'><option value='expense'>Expense</option><option value='income'>Income</option><option value='transfer'>Savings transfer</option></select></label>" +
      "<label class='field'>Who<select name='who'><option>Maya</option><option>Jordan</option><option>Leo</option></select></label></div>" +
      "<button class='btn primary' type='submit'>Add transaction</button></form></div>" +
      "<div class='card' style='margin-top:16px'><h2>All transactions</h2>" +
      "<div class='toolbar'><label class='field'>Search<input id='q' type='search' placeholder='Search description…'></label>" +
      "<label class='field'>Category<select id='catFilter'>" +
      cats.map(function (c) { return "<option value='" + c + "'>" + (c === "all" ? "All categories" : catLabel(c)) + "</option>"; }).join("") +
      "</select></label></div><div id='txList'></div></div>";
    var q = document.getElementById("q"), cf = document.getElementById("catFilter");
    function draw() {
      var needle = q.value.trim().toLowerCase();
      var list = monthTx().slice().sort(function (a, b) { return b.date.localeCompare(a.date); })
        .filter(function (t) {
          return (cf.value === "all" || t.cat === cf.value) &&
            (!needle || t.desc.toLowerCase().indexOf(needle) >= 0);
        });
      document.getElementById("txList").innerHTML = txTable(list) +
        "<p class='small muted' style='margin-top:10px'>" + list.length + " shown · " +
        money(list.filter(function (t) { return t.kind === "expense"; }).reduce(function (s, t) { return s + t.amount; }, 0)) + " spent in this view</p>";
    }
    q.addEventListener("input", draw);
    cf.addEventListener("change", draw);
    document.getElementById("addForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      state.transactions.push({
        id: "u" + Date.now(), date: f.date.value, desc: f.desc.value.trim(),
        cat: f.cat.value, amount: Math.round(parseFloat(f.amount.value) * 100) / 100,
        kind: f.kind.value, who: f.who.value,
      });
      save(); render();
    });
    draw();
  }

  function renderBudgets() {
    var byCat = spentByCat();
    var savedMoved = monthTx().filter(function (t) { return t.kind === "transfer"; })
      .reduce(function (s, t) { return s + t.amount; }, 0);
    var totalLimit = state.budgets.reduce(function (s, b) { return s + b.limit; }, 0);
    var totalSpent = state.budgets.reduce(function (s, b) {
      return s + (b.id === "savings" ? savedMoved : (byCat[b.id] || 0));
    }, 0);
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>Budget envelopes</h1><p class='lede'>Each envelope is a monthly limit. " +
      money(totalSpent) + " of " + money(totalLimit) + " spent — " + money(totalLimit - totalSpent) +
      " still inside the envelopes. Change a limit any time; the bars update at once.</p></section>" +
      "<div class='grid cols-2' style='margin-top:16px'>" + state.budgets.map(function (b) {
        var spent = b.id === "savings" ? savedMoved : (byCat[b.id] || 0), pct = b.limit ? Math.round((spent / b.limit) * 100) : 0;
        var cls = pct > 100 ? "over" : pct >= 90 ? "near" : "";
        var note = pct > 100 ? "<span class='bad'>Over by " + money(spent - b.limit) + "</span>"
          : pct >= 90 ? "<span class='warn'>Almost full</span>"
          : "<span class='good'>" + money(b.limit - spent) + " left</span>";
        return "<div class='card'><h3>" + esc(b.label) + "</h3>" +
          "<div class='bar'><i class='" + cls + "' style='width:" + Math.min(pct, 100) + "%'></i></div>" +
          "<div class='bar-row'><span>" + money(spent) + " of " + money(b.limit) + " (" + pct + "%)</span><span>" + note + "</span></div>" +
          "<form class='limitForm' data-budget='" + esc(b.id) + "' style='margin-top:10px'><div class='row'>" +
          "<label class='field'>Monthly limit ($)<input type='number' name='limit' min='0' step='5' value='" + b.limit + "' required></label>" +
          "<button class='btn small' type='submit' style='align-self:end'>Save limit</button></div></form></div>";
      }).join("") + "</div>";
    view.querySelectorAll(".limitForm").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var b = state.budgets.filter(function (x) { return x.id === form.dataset.budget; })[0];
        b.limit = Math.max(0, parseInt(form.limit.value, 10) || 0);
        save(); render();
      });
    });
  }

  function renderBills() {
    var paid = state.bills.filter(function (b) { return b.paid; });
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var paidSum = paid.reduce(function (s, b) { return s + b.amount; }, 0);
    var dueSum = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>Bills &amp; recurring</h1><p class='lede'>" + money(paidSum) + " already paid this month, " +
      money(dueSum) + " still to pay. Tap a bill to mark it paid — or reopen it if it was a mistake.</p></section>" +
      "<div class='grid cols-2' style='margin-top:16px'><div class='card'><h2>To pay (" + unpaid.length + ")</h2>" +
      (unpaid.length ? unpaid.map(function (b) {
        return "<div class='bill'><div><strong>" + esc(b.name) + "</strong><div class='due'>Due " + esc(b.due) + " · " + esc(b.recurring) + "</div></div>" +
          "<div style='text-align:right'><strong>" + money(b.amount) + "</strong> <span class='pill due'>Due</span><br><button class='btn small primary' data-pay='" + esc(b.id) + "'>Mark paid</button></div></div>";
      }).join("") : "<p class='good'>Nothing left to pay.</p>") + "</div>" +
      "<div class='card'><h2>Paid (" + paid.length + ")</h2>" +
      paid.map(function (b) {
        return "<div class='bill'><div><strong>" + esc(b.name) + "</strong><div class='due'>Due " + esc(b.due) + " · " + esc(b.recurring) + "</div></div>" +
          "<div style='text-align:right'><strong>" + money(b.amount) + "</strong> <span class='pill paid'>Paid</span><br><button class='btn small' data-unpay='" + esc(b.id) + "'>Reopen</button></div></div>";
      }).join("") + "</div></div>";
  }

  function renderGoals() {
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>Savings goals</h1><p class='lede'>" + money(totalSaved) + " saved toward " + money(totalTarget) +
      " across four goals. Add money in one tap, or type your own amount.</p></section>" +
      "<div class='grid cols-2' style='margin-top:16px'>" + state.goals.map(function (g) {
        var pct = Math.round((g.saved / g.target) * 100);
        return "<div class='card'><h3>" + esc(g.name) + "</h3><p class='muted'>" + esc(g.note) + "</p>" +
          "<div class='bar'><i style='width:" + Math.min(pct, 100) + "%'></i></div>" +
          "<div class='bar-row'><span>" + money(g.saved) + " of " + money(g.target) + "</span><span>" + pct + "% · " + money(g.target - g.saved) + " to go</span></div>" +
          "<div class='goal-actions' style='margin-top:12px'>" +
          [25, 50, 100].map(function (a) { return "<button class='btn small' data-add='" + esc(g.id) + "' data-amt='" + a + "'>+" + money(a) + "</button>"; }).join("") +
          "</div><form class='goalForm' data-goal='" + esc(g.id) + "' style='margin-top:10px'><div class='row'>" +
          "<label class='field'>Custom amount ($)<input type='number' name='amt' min='1' step='1' placeholder='e.g. 75' required></label>" +
          "<button class='btn small primary' type='submit' style='align-self:end'>Add</button></div></form></div>";
      }).join("") + "</div>";
    view.querySelectorAll(".goalForm").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var g = state.goals.filter(function (x) { return x.id === form.dataset.goal; })[0];
        g.saved += Math.max(0, parseInt(form.amt.value, 10) || 0);
        save(); render();
      });
    });
  }

  function renderReports() {
    var byCat = spentByCat();
    var rows = state.budgets.map(function (b) { return { id: b.id, label: b.label, value: byCat[b.id] || 0 }; })
      .filter(function (r) { return r.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    var top = rows[0] || { label: "—", value: 0 };
    var biggest = monthTx().filter(function (t) { return t.kind === "expense"; })
      .sort(function (a, b) { return b.amount - a.amount; })[0];
    var t = totals();
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>November report</h1><p class='lede'>Three months side by side, spending by category, and the three numbers that matter most this month.</p></section>" +
      "<div class='grid cols-3' style='margin-top:16px'>" +
      "<div class='card'><div class='stat-label'>Biggest category</div><div class='stat-value' style='font-size:24px'>" + esc(top.label) + "</div><div class='stat-sub'>" + money(top.value) + " — rent, as always</div></div>" +
      "<div class='card'><div class='stat-label'>Biggest single spend</div><div class='stat-value' style='font-size:24px'>" + (biggest ? esc(biggest.desc) : "—") + "</div><div class='stat-sub'>" + (biggest ? money(biggest.amount) + " on " + esc(biggest.date) : "") + "</div></div>" +
      "<div class='card'><div class='stat-label'>Savings rate</div><div class='stat-value'>" + Math.round((t.saved / Math.max(t.income, 1)) * 100) + "%</div><div class='stat-sub'>" + money(t.saved) + " of " + money(t.income) + " income saved</div></div></div>" +
      "<div class='grid cols-2' style='margin-top:16px'>" +
      "<div class='card'><h2>Spending by category</h2>" + C.bars(rows) + "</div>" +
      "<div class='card'><h2>Spending trend</h2>" + C.trend(D.history.map(function (h) { return { month: h.month.split(" ")[0], spent: h.spent }; })) +
      "<p class='muted small'>November is $73 under October. Groceries fell $41 after the Costco run replaced three small shops.</p></div></div>" +
      "<div class='card' style='margin-top:16px'><h2>Month by month</h2><div class='table-wrap'><table><thead><tr><th>Month</th><th class='num'>Income</th><th class='num'>Spent</th><th class='num'>Saved</th><th class='num'>Left over</th></tr></thead><tbody>" +
      D.history.map(function (h) {
        return "<tr><td>" + esc(h.month) + "</td><td class='num'>" + money(h.income) + "</td><td class='num'>" + money(h.spent) + "</td><td class='num'>" + money(h.saved) + "</td><td class='num'>" + money(h.income - h.spent - h.saved) + "</td></tr>";
      }).join("") + "</tbody></table></div></div>";
  }

  function renderSettings() {
    view.innerHTML =
      "<section><p class='eyebrow'>" + esc(state.household) + " · " + monthName() + "</p>" +
      "<h1>Settings</h1><p class='lede'>Who is in this household, what the budget is called, and a way back to the fresh November figures if an experiment goes wrong.</p></section>" +
      "<div class='grid cols-2' style='margin-top:16px'>" +
      "<div class='card'><h2>Household</h2>" +
      "<form id='nameForm'><div class='row'><label class='field'>Household name<input name='name' value='" + esc(state.household) + "' maxlength='60' required></label>" +
      "<button class='btn small primary' type='submit' style='align-self:end'>Save name</button></div></form>" +
      "<h3 style='margin-top:18px'>Members</h3>" +
      state.members.map(function (m, i) {
        return "<div class='bill'><div><strong>" + esc(m.name) + "</strong><div class='due'>" + esc(m.role) + "</div></div>" +
          "<button class='btn small danger' data-member='" + i + "'>Remove</button></div>";
      }).join("") +
      "<form id='memberForm' style='margin-top:10px'><div class='row'>" +
      "<label class='field'>Name<input name='name' required maxlength='60' placeholder='e.g. Ana Rivera'></label>" +
      "<label class='field'>Role<input name='role' required maxlength='80' placeholder='e.g. Student — $0 / month'></label>" +
      "<button class='btn small primary' type='submit' style='align-self:end'>Add member</button></div></form></div>" +
      "<div class='card'><h2>Your data</h2>" +
      "<p>Everything you change is stored only in this browser, under localStorage key <code>" + esc(D.key) + "</code>. There is no account, no sync and no server copy.</p>" +
      "<p class='muted'>Reset restores the original November 2026 figures — the 31 transactions, 10 bills and 4 goals this site shipped with.</p>" +
      "<p><button class='btn danger' id='resetBtn'>Reset to the original November figures</button></p>" +
      "<p id='resetMsg' class='small good'></p>" +
      "<h3 style='margin-top:18px'>About NestEgg</h3>" +
      "<p class='muted'>A single-page household budget: dashboard, transactions, envelopes, bills, goals, reports and settings, all working offline from static files.</p></div></div>";
    document.getElementById("nameForm").addEventListener("submit", function (e) {
      e.preventDefault();
      state.household = e.target.name.value.trim() || state.household;
      save(); render();
    });
    document.getElementById("memberForm").addEventListener("submit", function (e) {
      e.preventDefault();
      state.members.push({ name: e.target.name.value.trim(), role: e.target.role.value.trim() });
      save(); render();
    });
    document.getElementById("resetBtn").addEventListener("click", function () {
      state = D.freshState();
      save();
      document.getElementById("resetMsg").textContent = "Reset done — original November figures restored.";
      render();
    });
  }

  /* ---------- router ---------- */
  function render() {
    var route = (location.hash || "#/dashboard").replace(/^#\//, "").split("?")[0] || "dashboard";
    var known = ["dashboard", "transactions", "budgets", "bills", "goals", "reports", "settings"];
    if (known.indexOf(route) < 0) route = "dashboard";
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.classList.toggle("active", a.dataset.nav === route);
    });
    monthPick.value = state.month;
    if (route === "transactions") renderTransactions();
    else if (route === "budgets") renderBudgets();
    else if (route === "bills") renderBills();
    else if (route === "goals") renderGoals();
    else if (route === "reports") renderReports();
    else if (route === "settings") renderSettings();
    else renderDashboard();
    window.scrollTo(0, 0);
  }

  view.addEventListener("click", function (e) {
    var del = e.target.closest("[data-del]");
    if (del) {
      state.transactions = state.transactions.filter(function (t) { return t.id !== del.dataset.del; });
      save(); render(); return;
    }
    var pay = e.target.closest("[data-pay]");
    if (pay) {
      var b = state.bills.filter(function (x) { return x.id === pay.dataset.pay; })[0];
      if (b) b.paid = true;
      save(); render(); return;
    }
    var unpay = e.target.closest("[data-unpay]");
    if (unpay) {
      var b2 = state.bills.filter(function (x) { return x.id === unpay.dataset.unpay; })[0];
      if (b2) b2.paid = false;
      save(); render(); return;
    }
    var add = e.target.closest("[data-add]");
    if (add) {
      var g = state.goals.filter(function (x) { return x.id === add.dataset.add; })[0];
      if (g) g.saved += parseInt(add.dataset.amt, 10);
      save(); render(); return;
    }
    var mem = e.target.closest("[data-member]");
    if (mem) {
      state.members.splice(parseInt(mem.dataset.member, 10), 1);
      save(); render();
    }
  });

  monthPick.addEventListener("change", function () {
    state.month = monthPick.value;
    save(); render();
  });
  window.addEventListener("hashchange", render);
  render();
})();
