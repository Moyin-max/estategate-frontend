// Calls the backend for resident and guard screens and tidies up the answers.
// Needs config.js and auth-api.js to be loaded first.
// Every answer is also written to the browser console as "[EG] ..." so problems are easy to spot (press F12).

const EGData = (function () {
  const DEBUG = true;

  function pick(obj, names, fallback) {
    if (!obj) return fallback;
    for (let i = 0; i < names.length; i++) {
      const value = obj[names[i]];
      if (value !== undefined && value !== null && value !== "") return value;
    }
    return fallback;
  }

  // Lists can come back as an array, or inside { passes: [...] }, { data: [...] } and so on
  function listFrom(payload, keys) {
    if (Array.isArray(payload)) return payload;
    if (payload && typeof payload === "object") {
      for (let i = 0; i < keys.length; i++) {
        if (Array.isArray(payload[keys[i]])) return payload[keys[i]];
      }
      if (payload.data && payload.data !== payload) return listFrom(payload.data, keys);
    }
    return [];
  }

  // One object made from the answer and the object inside it ({ pass: {...} } or { data: {...} })
  function flatten(payload) {
    const inner = payload && (payload.pass || payload.visit || payload.data || payload.walkIn || payload.request);
    return Object.assign({}, payload, inner && typeof inner === "object" && !Array.isArray(inner) ? inner : {});
  }

  function log(label, data) {
    if (DEBUG && typeof console !== "undefined") console.log("[EG] " + label, data);
  }

  async function call(path, options) {
    const data = await EGAuth.api(path, options);
    log((options && options.method ? options.method : "GET") + " " + path, data);
    return data;
  }

  function statusOf(raw) {
    return String(raw || "").toUpperCase().replace(/[\s-]+/g, "_");
  }

  const STATUS = {
    ACTIVE: ["Active", "badge-green"],
    PENDING: ["Waiting", "badge-purple"],
    INSIDE: ["Inside", "badge-purple"],
    EXIT_REQUESTED: ["Exit requested", "badge-purple"],
    EXITED: ["Left", "badge-grey"],
    COMPLETED: ["Left", "badge-grey"],
    USED: ["Used", "badge-grey"],
    CANCELLED: ["Cancelled", "badge-red"],
    CANCELED: ["Cancelled", "badge-red"],
    EXPIRED: ["Expired", "badge-grey"],
    APPROVED: ["Approved", "badge-green"],
    REJECTED: ["Refused", "badge-red"],
    DECLINED: ["Refused", "badge-red"]
  };

  function statusInfo(status) {
    if (STATUS[status]) return STATUS[status];
    const label = String(status || "Unknown").toLowerCase().replace(/_/g, " ");
    return [label.charAt(0).toUpperCase() + label.slice(1), "badge-grey"];
  }

  function normPass(raw) {
    const p = flatten(raw) || {};
    const house = p.house && typeof p.house === "object" ? p.house.houseNumber : p.house;
    let status = statusOf(pick(p, ["status"], "ACTIVE"));
    const validTo = pick(p, ["validTo", "validUntil", "expiresAt"], "");
    if (status === "ACTIVE" && validTo && new Date(validTo).getTime() < Date.now()) status = "EXPIRED";

    return {
      id: String(pick(p, ["id", "_id", "passId"], "")),
      visitor: pick(p, ["visitorName", "visitor", "name"], "Visitor"),
      phone: pick(p, ["visitorPhone", "phoneNumber", "phone"], ""),
      purpose: pick(p, ["purpose"], "Guest"),
      code: String(pick(p, ["passCode", "code"], "")),
      qrToken: pick(p, ["qrToken"], ""),
      exitCode: String(pick(p, ["exitPassCode"], "")),
      exitQr: pick(p, ["exitQrToken"], ""),
      validFrom: pick(p, ["validFrom", "startsAt"], ""),
      validTo: validTo,
      status: status,
      house: pick(p, ["houseNumber"], house || ""),
      enteredAt: pick(p, ["enteredAt", "entryTime", "entryAt", "checkedInAt", "insideSince", "updatedAt"], "")
    };
  }

  function normWalkIn(raw) {
    const w = flatten(raw) || {};
    const house = w.house && typeof w.house === "object" ? w.house.houseNumber : w.house;
    return {
      id: String(pick(w, ["id", "_id"], "")),
      name: pick(w, ["visitorName", "name"], "Visitor"),
      phone: pick(w, ["visitorPhone", "phone", "phoneNumber"], ""),
      purpose: pick(w, ["purpose"], ""),
      requestedAt: pick(w, ["createdAt", "requestedAt"], ""),
      status: statusOf(pick(w, ["status"], "PENDING")),
      house: pick(w, ["houseNumber"], house || "")
    };
  }

  // ----- Resident -----
  const resident = {
    async dashboard() {
      const flat = flatten(await call("/api/residents/dashboard"));
      return {
        activePasses: Number(pick(flat, ["activePasses"], 0)),
        insideNow: Number(pick(flat, ["insideNow"], 0)),
        pendingWalkIns: Number(pick(flat, ["pendingWalkIns"], 0)),
        completedVisits: Number(pick(flat, ["completedVisits"], 0)),
        unreadNotifications: Number(pick(flat, ["unreadNotifications"], 0)),
        recentPasses: listFrom(flat.recentPasses, ["passes"]).map(normPass)
      };
    },
    async passes() {
      return listFrom(await call("/api/residents/passes"), ["passes", "items", "results"]).map(normPass);
    },
    async createPass(body) {
      return normPass(await call("/api/residents/passes", { method: "POST", body: body }));
    },
    cancelPass(id) {
      return call("/api/residents/passes/" + encodeURIComponent(id) + "/cancel", { method: "PATCH" });
    },
    remindPass(id) {
      return call("/api/residents/passes/" + encodeURIComponent(id) + "/remind", { method: "POST" });
    },
    async requestExit(id) {
      const flat = flatten(await call("/api/residents/passes/" + encodeURIComponent(id) + "/request-exit", { method: "POST" }));
      return { exitCode: String(pick(flat, ["exitPassCode"], "")), exitQr: pick(flat, ["exitQrToken"], "") };
    },
    async walkIns() {
      return listFrom(await call("/api/residents/walk-in-requests"), ["requests", "walkIns", "walkInRequests", "items"]).map(normWalkIn);
    },
    approveWalkIn(id) {
      return call("/api/residents/walk-in-requests/" + encodeURIComponent(id) + "/approve", { method: "POST" });
    },
    rejectWalkIn(id) {
      return call("/api/residents/walk-in-requests/" + encodeURIComponent(id) + "/reject", { method: "POST" });
    }
  };

  // ----- Guard -----
  const guard = {
    // input: { passCode } or { qrToken }
    async verifyPass(input) {
      const data = await call("/api/guard/verify-pass", { method: "POST", body: input });
      return { valid: !(data && data.valid === false), reason: pick(data, ["reason", "message"], ""), pass: normPass(data) };
    },
    confirmEntry(passId, gateName) {
      return call("/api/guard/confirm-entry", { method: "POST", body: { passId: passId, gateName: gateName } });
    },
    async inside() {
      return listFrom(await call("/api/guard/inside-visitors"), ["visitors", "insideVisitors", "passes", "items"]).map(normPass);
    },
    logWalkIn(body) {
      return call("/api/guard/walk-ins", { method: "POST", body: body });
    },
    // input: { exitPassCode } or { exitQrToken }
    async verifyExit(input) {
      const data = await call("/api/guard/verify-exit", { method: "POST", body: input });
      return { valid: !(data && data.valid === false), reason: pick(data, ["reason", "message"], ""), pass: normPass(data) };
    },
    confirmSignout(passId, gateName) {
      return call("/api/guard/confirm-signout", { method: "POST", body: { passId: passId, gateName: gateName } });
    }
  };

  // ----- Small helpers the pages share -----
  function formatWhen(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    let h = d.getHours();
    const suffix = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    const time = h + ":" + String(d.getMinutes()).padStart(2, "0") + " " + suffix;
    const now = new Date();
    const same = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    return same ? "Today, " + time : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + time;
  }

  function gateName() {
    const user = EGAuth.getUser();
    return (user && user.assignedGate) || "Main Gate";
  }

  function inputValue(d) {
    const pad = n => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  return { resident, guard, statusInfo, formatWhen, gateName, inputValue, pick, listFrom };
})();
