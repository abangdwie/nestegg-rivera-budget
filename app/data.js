/* NestEgg data: November 2026 seed figures for one fictional household,
   plus the tiny localStorage store the app reads and writes.
   All amounts are US dollars. Nothing here leaves the browser. */

(function () {
  var KEY = "nestegg-rivera-v1";

  var CATEGORIES = [
    { id: "housing", label: "Housing", limit: 1650 },
    { id: "groceries", label: "Groceries", limit: 620 },
    { id: "utilities", label: "Utilities", limit: 420 },
    { id: "transport", label: "Transport", limit: 340 },
    { id: "dining", label: "Dining out", limit: 180 },
    { id: "kids", label: "Kids", limit: 260 },
    { id: "health", label: "Health", limit: 150 },
    { id: "fun", label: "Fun", limit: 120 },
    { id: "savings", label: "Savings", limit: 800 },
    { id: "income", label: "Income", limit: 0 },
  ];

  var seedTransactions = [
    { id: "t01", date: "2026-11-01", desc: "November rent", cat: "housing", amount: 1650, kind: "expense", who: "Maya" },
    { id: "t02", date: "2026-11-01", desc: "Maya — teaching salary", cat: "income", amount: 3400, kind: "income", who: "Maya" },
    { id: "t03", date: "2026-11-02", desc: "Auto-transfer to emergency fund", cat: "savings", amount: 800, kind: "transfer", who: "Maya" },
    { id: "t04", date: "2026-11-02", desc: "Whole Foods Market", cat: "groceries", amount: 142, kind: "expense", who: "Jordan" },
    { id: "t05", date: "2026-11-03", desc: "City electric bill", cat: "utilities", amount: 128, kind: "expense", who: "Maya" },
    { id: "t06", date: "2026-11-04", desc: "Shell — petrol", cat: "transport", amount: 46, kind: "expense", who: "Jordan" },
    { id: "t07", date: "2026-11-05", desc: "Neighbourhood gym", cat: "health", amount: 45, kind: "expense", who: "Jordan" },
    { id: "t08", date: "2026-11-06", desc: "Trader Joe's", cat: "groceries", amount: 96, kind: "expense", who: "Maya" },
    { id: "t09", date: "2026-11-07", desc: "Home internet", cat: "utilities", amount: 79, kind: "expense", who: "Maya" },
    { id: "t10", date: "2026-11-08", desc: "Leo's school lunches", cat: "kids", amount: 38, kind: "expense", who: "Maya" },
    { id: "t11", date: "2026-11-09", desc: "Dinner at Rosa's Taqueria", cat: "dining", amount: 54, kind: "expense", who: "Jordan" },
    { id: "t12", date: "2026-11-10", desc: "CVS pharmacy", cat: "health", amount: 32, kind: "expense", who: "Jordan" },
    { id: "t13", date: "2026-11-11", desc: "Downtown parking", cat: "transport", amount: 28, kind: "expense", who: "Maya" },
    { id: "t14", date: "2026-11-12", desc: "Costco weekly shop", cat: "groceries", amount: 187, kind: "expense", who: "Jordan" },
    { id: "t15", date: "2026-11-13", desc: "Cinema — movie night", cat: "fun", amount: 36, kind: "expense", who: "Maya" },
    { id: "t16", date: "2026-11-14", desc: "Water bill", cat: "utilities", amount: 64, kind: "expense", who: "Maya" },
    { id: "t17", date: "2026-11-15", desc: "Jordan — nursing salary", cat: "income", amount: 2450, kind: "income", who: "Jordan" },
    { id: "t18", date: "2026-11-15", desc: "Mobile phone plan", cat: "utilities", amount: 118, kind: "expense", who: "Jordan" },
    { id: "t19", date: "2026-11-16", desc: "Shell — petrol", cat: "transport", amount: 52, kind: "expense", who: "Jordan" },
    { id: "t20", date: "2026-11-17", desc: "Farmers market", cat: "groceries", amount: 61, kind: "expense", who: "Maya" },
    { id: "t21", date: "2026-11-18", desc: "Car insurance premium", cat: "transport", amount: 142, kind: "expense", who: "Jordan" },
    { id: "t22", date: "2026-11-19", desc: "Leo's school supplies", cat: "kids", amount: 74, kind: "expense", who: "Maya" },
    { id: "t23", date: "2026-11-20", desc: "Takeout — Thai Basil", cat: "dining", amount: 48, kind: "expense", who: "Jordan" },
    { id: "t24", date: "2026-11-21", desc: "Leo's new trainers", cat: "kids", amount: 86, kind: "expense", who: "Jordan" },
    { id: "t25", date: "2026-11-22", desc: "Corner coffee shop", cat: "dining", amount: 22, kind: "expense", who: "Maya" },
    { id: "t26", date: "2026-11-23", desc: "Leo's after-school club", cat: "kids", amount: 35, kind: "expense", who: "Maya" },
    { id: "t27", date: "2026-11-24", desc: "Pizza night", cat: "dining", amount: 40, kind: "expense", who: "Jordan" },
    { id: "t28", date: "2026-11-25", desc: "Pharmacy refill", cat: "health", amount: 65, kind: "expense", who: "Maya" },
    { id: "t29", date: "2026-11-25", desc: "Streaming subscription", cat: "fun", amount: 15, kind: "expense", who: "Jordan" },
    { id: "t30", date: "2026-11-26", desc: "Board game for family night", cat: "fun", amount: 45, kind: "expense", who: "Maya" },
    { id: "t31", date: "2026-11-26", desc: "Street parking", cat: "transport", amount: 19, kind: "expense", who: "Jordan" },
  ];

  var seedBills = [
    { id: "b01", name: "Rent", amount: 1650, due: "2026-11-01", paid: true, recurring: "Monthly" },
    { id: "b02", name: "Emergency fund transfer", amount: 800, due: "2026-11-02", paid: true, recurring: "Monthly" },
    { id: "b03", name: "Gym membership", amount: 45, due: "2026-11-05", paid: true, recurring: "Monthly" },
    { id: "b04", name: "Electric bill", amount: 128, due: "2026-11-12", paid: true, recurring: "Monthly" },
    { id: "b05", name: "Home internet", amount: 79, due: "2026-11-15", paid: true, recurring: "Monthly" },
    { id: "b06", name: "Water bill", amount: 64, due: "2026-11-18", paid: true, recurring: "Monthly" },
    { id: "b07", name: "Mobile phone plan", amount: 118, due: "2026-11-20", paid: true, recurring: "Monthly" },
    { id: "b08", name: "Car insurance", amount: 142, due: "2026-11-25", paid: true, recurring: "Monthly" },
    { id: "b09", name: "Streaming subscription", amount: 15, due: "2026-11-26", paid: false, recurring: "Monthly" },
    { id: "b10", name: "Trash collection", amount: 28, due: "2026-11-28", paid: false, recurring: "Monthly" },
  ];

  var seedGoals = [
    { id: "g01", name: "Emergency fund", target: 6000, saved: 4250, note: "Six months of essentials, for peace of mind." },
    { id: "g02", name: "Family vacation", target: 1800, saved: 950, note: "A week at the coast next summer." },
    { id: "g03", name: "New car down payment", target: 5000, saved: 1200, note: "Replacing the 2012 hatchback." },
    { id: "g04", name: "Leo's school fund", target: 900, saved: 410, note: "Trips, books and the spring term." },
  ];

  var seedMembers = [
    { name: "Maya Rivera", role: "Teacher — $3,400 / month" },
    { name: "Jordan Rivera", role: "Nurse — $2,450 / month" },
    { name: "Leo Rivera", role: "Age 8 — pocket money $10 / week" },
  ];

  var seedHistory = [
    { month: "Sep 2026", income: 5850, spent: 3310, saved: 800 },
    { month: "Oct 2026", income: 5850, spent: 3520, saved: 800 },
    { month: "Nov 2026", income: 5850, spent: 3447, saved: 800 },
  ];

  function freshState() {
    return {
      transactions: JSON.parse(JSON.stringify(seedTransactions)),
      bills: JSON.parse(JSON.stringify(seedBills)),
      goals: JSON.parse(JSON.stringify(seedGoals)),
      members: JSON.parse(JSON.stringify(seedMembers)),
      budgets: CATEGORIES.filter(function (c) { return c.limit > 0; }).map(function (c) {
        return { id: c.id, label: c.label, limit: c.limit };
      }),
      household: "The Rivera household",
      month: "2026-11",
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed.transactions || !parsed.budgets) return freshState();
      return parsed;
    } catch (e) {
      return freshState();
    }
  }

  function saveState(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }

  window.NestEgg = window.NestEgg || {};
  window.NestEgg.data = {
    CATEGORIES: CATEGORIES,
    history: seedHistory,
    loadState: loadState,
    saveState: saveState,
    freshState: freshState,
    key: KEY,
  };
})();
