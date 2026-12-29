// How2Fish website connector.
// Inside Claude, How2Fish uses Claude's built-in accounts, database, uploads and AI.
// On the website, this file gives the app those same features using:
//   Firebase  - accounts (username + password), the database, and the AI checks
//   Cloudinary - photos and videos (it also turns iPhone videos into videos every phone can play)
// Fill in config.js to switch them on. Until then, How2Fish runs on each phone only.
(() => {
  const C = window.H2F_CONFIG;
  if (!C || window.claude) return;
  const fbOn = !!(C.firebase && C.firebase.apiKey);
  const cl = C.cloudinary || {};
  const clOn = !!(cl.cloudName && cl.uploadPreset);

  // ---- photo and video links ----
  if (clOn) {
    const base = 'https://res.cloudinary.com/' + cl.cloudName + '/';
    window.H2F_BLOB = id => {
      const pid = String(id).slice(2).replace(/--/g, '/');
      return id.startsWith('v_') ? base + 'video/upload/vc_auto,q_auto/' + pid + '.mp4' : base + 'image/upload/f_auto,q_auto/' + pid;
    };
    const ok = new RegExp('^' + base.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '(video|image)/upload/[\\w,]+/[\\w/-]+(\\.mp4)?$');
    window.H2F_OKSRC = s => ok.test(s);
    window.H2F_RAWVIDEO = true; // Cloudinary converts .MOV itself, so the phone doesn't have to
  }

  // ---- voice typing (the phone's own speech recognition) ----
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const DICT = SR ? (() => {
    let rec = null, onP = () => {}, onF = () => {};
    return {
      onPartial: f => { onP = f; }, onFinal: f => { onF = f; },
      start: async () => {
        rec = new SR(); rec.lang = C.speechLang || 'en-NG'; rec.interimResults = true; rec.continuous = true;
        rec.onresult = e => {
          let fin = '', part = '';
          for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else part += t; }
          if (part) onP({text: part}); if (fin) onF({text: fin.trim()});
        };
        rec.start();
      },
      stop: async () => { try { rec && rec.stop(); } catch (e) {} rec = null; }
    };
  })() : null;

  // ---- downloads (Value Card image) ----
  const DL = { save: async ({filename, data}) => {
    const url = URL.createObjectURL(data), a = document.createElement('a');
    a.href = url; a.download = filename || 'how2fish.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } };

  // ---- photo and video uploads ----
  const ASSETS = clOn ? {
    upload: async blob => {
      const fd = new FormData(); fd.append('file', blob); fd.append('upload_preset', cl.uploadPreset);
      const r = await fetch('https://api.cloudinary.com/v1_1/' + cl.cloudName + '/auto/upload', {method: 'POST', body: fd});
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.public_id) throw Object.assign(new Error((j.error && j.error.message) || 'upload failed'), {code: 'upload_failed'});
      return {id: (j.resource_type === 'video' ? 'v_' : 'i_') + j.public_id.replace(/\//g, '--')};
    },
    delete: async () => {} // deleting needs a server; old files stay in Cloudinary until removed there
  } : null;

  // ---- accounts, database, AI (Firebase) ----
  const SDK = C.sdkBase || 'https://www.gstatic.com/firebasejs/13.5.1/';
  const mail = u => String(u).toLowerCase() + '@' + (C.emailDomain || 'users.how2fish.app');
  let ready = null;
  const boot = () => ready || (ready = (async () => {
    if (!fbOn) return {};
    try {
      const [A, Au, F, AI] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js', 'firebase-ai.js'].map(f => import(SDK + f)));
      const app = A.initializeApp(C.firebase);
      const auth = Au.getAuth(app);
      await auth.authStateReady();
      let fs;
      try { fs = F.initializeFirestore(app, {ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({tabManager: F.persistentMultipleTabManager()})}); }
      catch (e) { fs = F.initializeFirestore(app, {ignoreUndefinedProperties: true}); }

      const wrapDoc = s => ({id: s.id, exists: s.exists(), data: () => s.data()});
      const wrapQ = s => ({docs: s.docs.map(wrapDoc), metadata: {fromCache: s.metadata.fromCache}});
      const query = (path, cons) => ({
        where: (f, op, v) => query(path, cons.concat(F.where(f, op, v))),
        limit: n => query(path, cons.concat(F.limit(n))),
        get: async () => wrapQ(await F.getDocs(F.query(F.collection(fs, path), ...cons))),
        onSnapshot: (cb, er) => F.onSnapshot(F.query(F.collection(fs, path), ...cons), {includeMetadataChanges: true}, s => cb(wrapQ(s)), er)
      });
      const DB = {
        collection: p => query(p, []),
        doc: p => {
          const ref = F.doc(fs, p);
          return {
            get: async () => wrapDoc(await F.getDoc(ref)),
            set: d => F.setDoc(ref, d),
            delete: () => F.deleteDoc(ref),
            onSnapshot: (cb, er) => F.onSnapshot(ref, s => cb(wrapDoc(s)), er)
          };
        }
      };

      const reauth = async pw => { const u = auth.currentUser; await Au.reauthenticateWithCredential(u, Au.EmailAuthProvider.credential(u.email, pw)); return u; };
      const USER = {
        id: async () => (auth.currentUser && auth.currentUser.uid) || null,
        isOwner: async () => {
          const u = auth.currentUser; if (!u) return false;
          try { return (await F.getDoc(F.doc(fs, 'admins', u.uid))).exists(); } catch (e) { return false; }
        },
        signUp: async (un, pw) => (await Au.createUserWithEmailAndPassword(auth, mail(un), pw)).user.uid,
        signIn: async (un, pw) => (await Au.signInWithEmailAndPassword(auth, mail(un), pw)).user.uid,
        signOut: () => Au.signOut(auth),
        changePassword: async (old, nw) => { const u = await reauth(old); await Au.updatePassword(u, nw); },
        remove: async pw => { if (!auth.currentUser) return; const u = await reauth(pw); await Au.deleteUser(u); }
      };

      let SAMPLE = null;
      try {
        const ai = AI.getAI(app, {backend: new AI.GoogleAIBackend()});
        const model = AI.getGenerativeModel(ai, {model: C.aiModel || 'gemini-3.5-flash-lite', generationConfig: {responseMimeType: 'application/json'}});
        const part = async im => {
          if (typeof im === 'string') { const m = im.match(/^data:([^;]+);base64,(.*)$/); return m ? {inlineData: {mimeType: m[1], data: m[2]}} : null; }
          const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(im); });
          return {inlineData: {mimeType: im.type || 'image/jpeg', data}};
        };
        SAMPLE = {
          json: async (prompt, o) => {
            const parts = [prompt];
            for (const im of ((o && o.images) || []).slice(0, 10)) { const p = await part(im); if (p) parts.push(p); }
            const t = (await model.generateContent(parts)).response.text();
            try { return JSON.parse(t); } catch (e) { const m = t.match(/[[{][\s\S]*[\]}]/); if (m) return JSON.parse(m[0]); throw e; }
          },
          limits: async () => null
        };
      } catch (e) { SAMPLE = null; }

      return {db: DB, user: USER, sample: SAMPLE};
    } catch (e) {
      console.warn('How2Fish: Firebase could not start', e);
      return {};
    }
  })());

  window.claude = {
    use: async n => {
      if (n === 'dictation') return DICT;
      if (n === 'downloads') return DL;
      if (n === 'assets') return ASSETS;
      const x = await boot();
      return x[n] || null;
    }
  };
})();
