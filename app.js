/* "בין הכיסאות" – שכבת נתונים משותפת למסך המנחה ולטלפון.
   עם הגדרות Firebase: נתונים משותפים לכל המשתתפים בזמן אמת.
   בלי הגדרות: מצב הדגמה מקומי (טאבים באותו מחשב בלבד). */
(function () {
  const cfg = window.GAME_CONFIG || {};
  const live = !!(cfg.firebase && cfg.firebase.apiKey && window.firebase);

  const ACTIVITIES = {
    1: { q: "איזה מענה קיים אצלכם ביחידה, שאתם חושבים שלא כולם כאן מכירים?", placeholder: "כתבו כאן…" },
    2: { q: "מה אתם חייבים לדעת כדי להתחיל לטפל בהפניה? ומה אפשר להשאיר לשיחת האינטייק?", placeholder: "כתבו כאן…", categories: true },
    3: { q: "מה היה יכול לעזור לו?", placeholder: "כתבו כאן…" }
  };
  const CATEGORIES = [
    { id: "must", label: "חייב בטופס ההפניה" },
    { id: "attach", label: "אם יש – תצרף" },
    { id: "intake", label: "יכול לחכות לאינטייק" }
  ];

  function norm(t) { return String(t || "").replace(/\s+/g, " ").trim(); }

  // ---------------- Firebase (Firestore) ----------------
  function makeLive() {
    const app = firebase.initializeApp(cfg.firebase);
    const db = firebase.firestore(app);
    const auth = firebase.auth(app);
    const col = db.collection("responses");
    const stateDoc = db.collection("state").doc("main");
    let respCbs = [], stateCbs = [], cache = [], state = { current: 0 }, started = false;

    function toRow(d) {
      const x = d.data();
      const ts = x.createdAt && x.createdAt.toDate ? x.createdAt.toDate().toISOString() : new Date().toISOString();
      return { id: d.id, activity: x.activity, category: x.category || null, text: x.text, hidden: !!x.hidden, created_at: ts };
    }
    function start() {
      if (started) return; started = true;
      col.onSnapshot((snap) => {
        cache = snap.docs.map(toRow).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
        respCbs.forEach(cb => cb(cache));
      }, () => {});
      stateDoc.onSnapshot((d) => {
        state = d.exists ? d.data() : { current: 0 };
        stateCbs.forEach(cb => cb(state));
      }, () => {});
    }
    async function ensureHost() {
      if (!auth.currentUser) await auth.signInAnonymously();
      return auth.currentUser.uid;
    }
    return {
      mode: "live",
      onResponses(cb) { respCbs.push(cb); start(); if (cache.length) cb(cache); },
      onState(cb) { stateCbs.push(cb); start(); cb(state); },
      async submit(activity, text, category) {
        await col.add({ activity, text: norm(text).slice(0, 140), category: category || null, hidden: false,
                        createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      },
      // registers this browser as host if the PIN matches the rules; remembered on this device
      async checkPin(pin) {
        const uid = await ensureHost();
        const ref = db.collection("hosts").doc(uid);
        try { const d = await ref.get(); if (d.exists) return true; } catch (e) {}
        try { await ref.set({ pin: String(pin) }); return true; }
        catch (e) { if (e && e.code === "permission-denied") return false; throw e; }
      },
      async isHost() {
        await new Promise(res => { const u = auth.onAuthStateChanged(() => { u(); res(); }); });
        if (!auth.currentUser) return false;
        try { return (await db.collection("hosts").doc(auth.currentUser.uid).get()).exists; } catch (e) { return false; }
      },
      async setState(pin, current) { await stateDoc.set({ current, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }); },
      async hide(pin, id, hidden) { await col.doc(id).update({ hidden }); },
      async setCategory(pin, id, category) { await col.doc(id).update({ category }); },
      async clear(pin, activity) {
        const snap = await col.where("activity", "==", activity).get();
        const docs = snap.docs;
        for (let i = 0; i < docs.length; i += 400) {
          const batch = db.batch(); docs.slice(i, i + 400).forEach(d => batch.delete(d.ref)); await batch.commit();
        }
      }
    };
  }

  // ---------------- Demo (local) ----------------
  function makeDemo() {
    const KEY = "bein_hakisaot_demo_v1";
    const bc = ("BroadcastChannel" in window) ? new BroadcastChannel(KEY) : null;
    let respCbs = [], stateCbs = [];
    function load() {
      try { return JSON.parse(localStorage.getItem(KEY)) || { responses: [], state: { current: 0 } }; }
      catch (e) { return { responses: [], state: { current: 0 } }; }
    }
    function save(d) {
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
      bc && bc.postMessage("changed"); emit();
    }
    function emit() { const d = load(); respCbs.forEach(cb => cb(d.responses)); stateCbs.forEach(cb => cb(d.state)); }
    bc && (bc.onmessage = emit);
    window.addEventListener("storage", (e) => { if (e.key === KEY) emit(); });
    const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
    function mutate(fn) { const d = load(); fn(d); save(d); }
    return {
      mode: "demo",
      onResponses(cb) { respCbs.push(cb); cb(load().responses); },
      onState(cb) { stateCbs.push(cb); cb(load().state); },
      async submit(activity, text, category) {
        mutate(d => d.responses.push({ id: uid(), activity, text: norm(text).slice(0, 140), category: category || null, hidden: false, created_at: new Date().toISOString() }));
      },
      async checkPin() { return true; },
      async isHost() { return true; },
      async setState(pin, current) { mutate(d => { d.state = { current }; }); },
      async hide(pin, id, hidden) { mutate(d => { const r = d.responses.find(x => x.id === id); if (r) r.hidden = hidden; }); },
      async setCategory(pin, id, category) { mutate(d => { const r = d.responses.find(x => x.id === id); if (r) r.category = category; }); },
      async clear(pin, activity) { mutate(d => { d.responses = d.responses.filter(r => r.activity !== activity); }); }
    };
  }

  window.Game = { backend: live ? makeLive() : makeDemo(), ACTIVITIES, CATEGORIES, norm };
})();
