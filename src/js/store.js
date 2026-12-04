// Shared sample data and helpers for the Resident and Guard pages.
// Data is saved in the browser (localStorage), so it works without the backend.
// Later, replace the load/save functions with real API calls.

const EG = (function () {
  // The demo resident who is logged in on the Resident pages
  const RESIDENT_HOUSE = "House 12";

  const KEYS = {
    passes: "eg_passes",
    walkins: "eg_walkins",
    inside: "eg_inside",
    exits: "eg_exits"
  };

  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Storage not available: changes will not be kept after a refresh
    }
  }

  function minutesFromNow(minutes) {
    return new Date(Date.now() + minutes * 60000).toISOString();
  }

  function seed(key) {
    if (key === KEYS.passes) {
      return [
        { id: "p2", visitor: "Chidi", phone: "", purpose: "Delivery", code: "305117",
          validFrom: minutesFromNow(-30), validUntil: minutesFromNow(1440), status: "active", createdAt: minutesFromNow(-30) },
        { id: "p1", visitor: "Ada O.", phone: "", purpose: "Guest", code: "482913",
          validFrom: minutesFromNow(-600), validUntil: minutesFromNow(-240), status: "used", createdAt: minutesFromNow(-700) },
        { id: "p3", visitor: "Emeka", phone: "", purpose: "Service provider", code: "771024",
          validFrom: minutesFromNow(-4320), validUntil: minutesFromNow(-2880), status: "active", createdAt: minutesFromNow(-4400) }
      ];
    }
    if (key === KEYS.walkins) {
      return [
        { id: "w1", name: "Kunle S.", phone: "Ends 6620", purpose: "Delivery rider", house: "House 12",
          requestedAt: minutesFromNow(-1), status: "pending", respondedAt: null }
      ];
    }
    if (key === KEYS.inside) {
      return [
        { id: "i1", name: "Bola E.", house: "House 9", type: "Walk-in", code: "", enteredAt: minutesFromNow(-60) }
      ];
    }
    return [];
  }

  function load(key) {
    let list = read(key);
    if (!list) {
      list = seed(key);
      write(key, list);
    }
    return list;
  }

  function save(key, list) {
    write(key, list);
  }

  // ----- Formatting helpers -----
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function formatTime(iso) {
    const d = new Date(iso);
    let h = d.getHours();
    const suffix = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return h + ":" + pad(d.getMinutes()) + " " + suffix;
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function formatWhen(iso) {
    const d = new Date(iso);
    if (sameDay(d, new Date())) return "Today, " + formatTime(iso);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + formatTime(iso);
  }

  function formatCode(code) {
    return code.slice(0, 3) + " " + code.slice(3);
  }

  function duration(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return m + " min";
    return m === 0 ? h + " h" : h + " h " + m + " min";
  }

  function minutesSince(iso) {
    return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  }

  // Value for <input type="datetime-local">
  function inputValue(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
      "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  // ----- Passes -----
  const PASS_LABEL = { active: "Active", used: "Used", expired: "Expired", cancelled: "Cancelled" };
  const PASS_BADGE = { active: "badge-green", used: "badge-purple", expired: "badge-grey", cancelled: "badge-red" };

  function passStatus(pass) {
    if (pass.status === "used" || pass.status === "cancelled") return pass.status;
    return new Date(pass.validUntil).getTime() < Date.now() ? "expired" : "active";
  }

  function newCode() {
    const taken = new Set(load(KEYS.passes).map(p => p.code));
    let code;
    do {
      code = String(Math.floor(100000 + Math.random() * 900000));
    } while (taken.has(code));
    return code;
  }

  // ----- Sidebar badges -----
  function refreshBadges() {
    const walkinBadge = document.getElementById("walkin-badge");
    if (walkinBadge) {
      const pending = load(KEYS.walkins).filter(w =>
        w.status === "pending" && (w.house || RESIDENT_HOUSE) === RESIDENT_HOUSE).length;
      walkinBadge.textContent = pending;
      walkinBadge.hidden = pending === 0;
    }
    const insideBadge = document.getElementById("inside-badge");
    if (insideBadge) {
      const inside = load(KEYS.inside).length;
      insideBadge.textContent = inside;
      insideBadge.hidden = inside === 0;
    }
  }

  return {
    KEYS, RESIDENT_HOUSE, load, save, pad, formatTime, formatWhen, formatCode, duration,
    minutesSince, inputValue, PASS_LABEL, PASS_BADGE, passStatus, newCode, refreshBadges
  };
})();
