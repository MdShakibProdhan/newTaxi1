(function () {
  "use strict";

  const SUPABASE_HOST = "https://ehqhajykskqaejglrgrv.supabase.co";
  const STORAGE_KEY = "sb-ehqhajykskqaejglrgrv-auth-token";
  const STATE_KEY = "tsf_offline_trainer_state_v2";
  const SIGNED_OUT_KEY = "tsf_offline_signed_out";
  const USER_ID = "b6eaaffc-6b87-4c85-ac89-3cad0870dff6";
  const USER_EMAIL = "mehedi.ek.du@gmail.com";

  function b64url(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function makeSession() {
    const jwt =
      b64url({ alg: "HS256", typ: "JWT" }) +
      "." +
      b64url({
        aud: "authenticated",
        exp: 4102444800,
        iat: 1764800000,
        iss: SUPABASE_HOST + "/auth/v1",
        sub: USER_ID,
        email: USER_EMAIL,
        role: "authenticated",
      }) +
      ".offline-signature";

    return {
      access_token: jwt,
      token_type: "bearer",
      expires_in: 315360000,
      expires_at: 4102444800,
      refresh_token: "offline-refresh-token",
      user: {
        id: USER_ID,
        aud: "authenticated",
        role: "authenticated",
        email: USER_EMAIL,
        email_confirmed_at: "2026-11-05T20:57:21.085321+00:00",
        phone: "",
        confirmed_at: "2026-11-05T20:57:21.085321+00:00",
        last_sign_in_at: new Date().toISOString(),
        app_metadata: { provider: "email", providers: ["email"] },
        user_metadata: { full_name: "Md Mehedi Hasan" },
        identities: [],
        created_at: "2026-11-05T20:57:21.085321+00:00",
        updated_at: "2026-11-05T20:57:21.085321+00:00",
      },
    };
  }

  // Always ensure authenticated session is active (no sign-in flow)
  try {
    localStorage.removeItem(SIGNED_OUT_KEY);
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(makeSession()));
    }
  } catch (_) {}

  const origFetch = window.fetch.bind(window);
  let dbPromise = null;

  async function loadDb() {
    if (!dbPromise) {
      const dataUrl = new URL("./data/course-data.json?v=3", window.location.href).href;
      dbPromise = origFetch(dataUrl).then((r) => {
        if (!r.ok) throw new Error("Failed to load offline course-data.json");
        return r.json();
      });
    }
    return dbPromise;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function uuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function loadState(db) {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.learnedIds)) return parsed;
      }
    } catch (_) {}

    const initial = {
      language: (db.profile && db.profile.language) || "en",
      learnedIds: [],
      openExam: null,
      customExams: [],
    };
    saveState(initial);
    return initial;
  }

  function saveState(state) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function jsonResp(data, status, extraHeaders) {
    if (status === 204 || data === undefined) {
      return new Response(null, { status: status || 204, headers: extraHeaders || {} });
    }
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, extraHeaders || {}),
    });
  }

  function formatQuestion(q, lang, shuffleOpts) {
    const t = (q.translations && q.translations[lang]) || {};
    const opts = (q.options || []).map((o) => ({
      id: o.id,
      label: (o.translations && o.translations[lang]) || o.label,
    }));
    return {
      id: q.id,
      gloss: lang === "en" ? t.gloss || q.gloss || null : null,
      image: q.image || null,
      prompt: t.prompt || q.prompt,
      options: shuffleOpts ? shuffle(opts) : opts,
      unit_id: q.unit_id,
      source_id: q.source_id || null,
    };
  }

  function getTopicQuotas(db) {
    const topicUnits = (db.units || [])
      .filter((u) => u.kind === "topic")
      .sort((a, b) => a.position - b.position);
    // Official Traficom exam breakdown: 15, 15, 10, 10, 10 (total 60, pass 12, 12, 7, 7, 7)
    const defaults = [
      { count: 15, required: 12 },
      { count: 15, required: 12 },
      { count: 10, required: 7 },
      { count: 10, required: 7 },
      { count: 10, required: 7 },
    ];
    return topicUnits.map((u, idx) => ({
      unit_id: u.id,
      count: (defaults[idx] && defaults[idx].count) || 10,
      required: (defaults[idx] && defaults[idx].required) || 7,
    }));
  }

  function buildExamView(exam, db, lang) {
    const qMap = new Map((db.questions || []).map((q) => [q.id, q]));
    const isSubmitted = exam.status === "submitted";
    const questions = (exam.questions || []).map((eq) => {
      const q = qMap.get(eq.id);
      if (!q) return eq;
      const base = formatQuestion(q, lang, false);
      // Preserve option order recorded when exam started if available
      if (Array.isArray(eq.option_order)) {
        const optById = new Map(base.options.map((o) => [o.id, o]));
        base.options = eq.option_order.map((oid) => optById.get(oid)).filter(Boolean);
      }
      const selected = eq.selected_option_id || null;
      const t = (q.translations && q.translations[lang]) || {};
      return {
        ...base,
        position: eq.position,
        selected_option_id: selected,
        is_correct: isSubmitted ? selected === q.correct_option_id : null,
        correct_option_id: isSubmitted ? q.correct_option_id : null,
        explanation: isSubmitted ? t.explanation || q.explanation : null,
      };
    });

    return {
      id: exam.id,
      score: exam.score,
      total: exam.total,
      passed: exam.passed,
      status: exam.status,
      deadline: exam.deadline,
      per_topic: exam.per_topic,
      questions,
      time_used: exam.time_used,
      started_at: exam.started_at,
      server_time: new Date().toISOString(),
      submitted_at: exam.submitted_at,
    };
  }

  function finalizeOpenExam(db, state) {
    const exam = state.openExam;
    if (!exam) return null;
    const qMap = new Map((db.questions || []).map((q) => [q.id, q]));
    const quotas = getTopicQuotas(db);
    let totalRight = 0;
    const perTopicMap = new Map();
    for (const qt of quotas) {
      perTopicMap.set(qt.unit_id, {
        unit_id: qt.unit_id,
        right: 0,
        total: 0,
        required: qt.required,
        passed: false,
      });
    }
    for (const eq of exam.questions) {
      const q = qMap.get(eq.id);
      const bucket = perTopicMap.get(eq.unit_id);
      if (bucket) bucket.total += 1;
      if (q && eq.selected_option_id === q.correct_option_id) {
        totalRight += 1;
        if (bucket) bucket.right += 1;
      }
    }
    let allPassed = true;
    const perTopic = [];
    for (const bucket of perTopicMap.values()) {
      bucket.passed = bucket.right >= bucket.required;
      if (!bucket.passed) allPassed = false;
      perTopic.push(bucket);
    }

    const now = Date.now();
    const startedMs = Date.parse(exam.started_at) || now;
    exam.status = "submitted";
    exam.submitted_at = new Date(now).toISOString();
    exam.time_used = Math.max(1, Math.round((now - startedMs) / 1000));
    exam.score = totalRight;
    exam.total = exam.questions.length;
    exam.passed = allPassed;
    exam.per_topic = perTopic;

    state.customExams = [exam].concat(state.customExams || []);
    state.openExam = null;
    saveState(state);
    return exam;
  }

  function getExamById(examId, db, state, lang) {
    if (state.openExam && state.openExam.id === examId) {
      return buildExamView(state.openExam, db, lang);
    }
    const custom = (state.customExams || []).find((e) => e.id === examId);
    if (custom) {
      return buildExamView(custom, db, lang);
    }
    return null;
  }

  function applyPostgrestQuery(rows, urlObj) {
    let result = rows.slice();
    for (const [key, val] of urlObj.searchParams.entries()) {
      if (key === "select" || key === "order" || key === "limit" || key === "offset") continue;
      if (val.startsWith("eq.")) {
        const target = val.slice(3);
        result = result.filter((r) => String(r[key]) === target);
      } else if (val.startsWith("in.(") && val.endsWith(")")) {
        const set = new Set(val.slice(4, -1).split(","));
        result = result.filter((r) => set.has(String(r[key])));
      }
    }
    const order = urlObj.searchParams.get("order");
    if (order) {
      const [col, dir] = order.split(".");
      const mult = dir === "desc" ? -1 : 1;
      result.sort((a, b) => {
        if (a[col] < b[col]) return -1 * mult;
        if (a[col] > b[col]) return 1 * mult;
        return 0;
      });
    }
    return result;
  }

  async function handleSupabaseRequest(urlStr, init, reqObj) {
    const urlObj = new URL(urlStr);
    const path = urlObj.pathname;
    const method = ((init && init.method) || (reqObj && reqObj.method) || "GET").toUpperCase();
    const headers = new Headers((init && init.headers) || (reqObj && reqObj.headers) || {});
    let body = null;
    let rawBody = null;
    if (init && typeof init.body === "string") {
      rawBody = init.body;
    } else if (reqObj && method !== "GET" && method !== "HEAD") {
      try {
        rawBody = await reqObj.clone().text();
      } catch (_) {}
    }
    if (rawBody && rawBody.length > 0) {
      try {
        body = JSON.parse(rawBody);
      } catch (_) {}
    }

    // --- AUTH ENDPOINTS ---
    if (path.startsWith("/auth/v1/")) {
      if (path === "/auth/v1/token") {
        const grant = urlObj.searchParams.get("grant_type");
        if (grant === "password") {
          const email = (body && body.email ? String(body.email) : "").trim().toLowerCase();
          const pass = body && body.password ? String(body.password) : "";
          if (email === USER_EMAIL && pass === "Sahoib@2539600") {
            localStorage.removeItem(SIGNED_OUT_KEY);
            return jsonResp(makeSession(), 200);
          }
          return jsonResp({ error: "invalid_grant", error_description: "Invalid login credentials" }, 400);
        }
        if (grant === "refresh_token") {
          return jsonResp(makeSession(), 200);
        }
      }
      if (path === "/auth/v1/user") {
        if (method === "GET") return jsonResp(makeSession().user, 200);
        if (method === "PUT") return jsonResp(makeSession().user, 200);
      }
      if (path === "/auth/v1/logout") {
        localStorage.setItem(SIGNED_OUT_KEY, "1");
        return jsonResp(undefined, 204);
      }
      return jsonResp({}, 200);
    }

    const db = await loadDb();
    const state = loadState(db);

    // --- REST TABLES ---
    if (path.startsWith("/rest/v1/rpc/")) {
      const fn = path.slice("/rest/v1/rpc/".length);
      const lang = state.language || "en";

      if (fn === "is_staff") return jsonResp(false, 200);
      if (fn === "course_languages") return jsonResp(db.course_languages || ["en", "fi", "sv"], 200);

      if (fn === "set_language") {
        if (body && body.p_language) {
          state.language = body.p_language;
          saveState(state);
        }
        return jsonResp(undefined, 204);
      }

      if (fn === "trainer_overview") {
        if (state.openExam && state.openExam.status === "in_progress") {
          const dl = Date.parse(state.openExam.deadline);
          if (!isNaN(dl) && dl <= Date.now()) {
            finalizeOpenExam(db, state);
          }
        }
        const learnedSet = new Set(state.learnedIds);
        const topicUnits = (db.units || [])
          .filter((u) => u.kind === "topic")
          .sort((a, b) => a.position - b.position);
        const topics = topicUnits.map((u) => {
          const qs = (db.questions || []).filter((q) => q.unit_id === u.id);
          const learned = qs.filter((q) => learnedSet.has(q.id)).length;
          return { unit_id: u.id, total: qs.length, learned };
        });

        const recentExams = (state.customExams || []).map((e) => ({
          id: e.id,
          score: e.score,
          total: e.total,
          passed: e.passed,
          mistakes: e.total - e.score,
          submitted_at: e.submitted_at,
        }));

        let openExamSummary = null;
        if (state.openExam && state.openExam.status === "in_progress") {
          const answered = (state.openExam.questions || []).filter((q) => !!q.selected_option_id).length;
          openExamSummary = {
            id: state.openExam.id,
            total: state.openExam.questions.length,
            answered,
            deadline: state.openExam.deadline,
          };
        }

        return jsonResp(
          {
            gloss: lang === "en",
            total: (db.questions || []).length,
            learned: learnedSet.size,
            topics,
            language: lang,
            open_exam: openExamSummary,
            expires_at: null,
            exam_minutes: 45,
            recent_exams: recentExams,
          },
          200
        );
      }

      if (fn === "trainer_queue") {
        if (body && body.p_exam_id) {
          const ex = getExamById(body.p_exam_id, db, state, lang);
          if (!ex) return jsonResp([], 200);
          const wrongIds = (ex.questions || []).filter((q) => q.is_correct === false).map((q) => q.id);
          return jsonResp(wrongIds, 200);
        }
        if (body && body.p_unit_id) {
          const learnedSet = new Set(state.learnedIds);
          const unitQs = (db.questions || []).filter((q) => q.unit_id === body.p_unit_id);
          const unlearned = shuffle(unitQs.filter((q) => !learnedSet.has(q.id)).map((q) => q.id));
          const learned = shuffle(unitQs.filter((q) => learnedSet.has(q.id)).map((q) => q.id));
          return jsonResp(unlearned.concat(learned), 200);
        }
        return jsonResp([], 200);
      }

      if (fn === "trainer_question") {
        const q = (db.questions || []).find((x) => x.id === body.p_question_id);
        if (!q) return jsonResp({ message: "Question not found" }, 404);
        return jsonResp(formatQuestion(q, lang, true), 200);
      }

      if (fn === "trainer_answer") {
        const q = (db.questions || []).find((x) => x.id === body.p_question_id);
        if (!q) return jsonResp({ message: "Question not found" }, 404);
        const correct = body.p_option_id === q.correct_option_id;
        const learnedSet = new Set(state.learnedIds);
        if (correct) learnedSet.add(q.id);
        else learnedSet.delete(q.id);
        state.learnedIds = Array.from(learnedSet);
        saveState(state);
        const t = (q.translations && q.translations[lang]) || {};
        return jsonResp(
          {
            correct,
            correct_option_id: q.correct_option_id,
            explanation: t.explanation || q.explanation,
          },
          200
        );
      }

      if (fn === "trainer_reset_progress") {
        state.learnedIds = [];
        saveState(state);
        return jsonResp(undefined, 204);
      }

      if (fn === "trainer_start_exam") {
        if (state.openExam && state.openExam.status === "in_progress") {
          const dl = Date.parse(state.openExam.deadline);
          if (!isNaN(dl) && dl > Date.now()) {
            return jsonResp(state.openExam.id, 200);
          }
          finalizeOpenExam(db, state);
        }
        const quotas = getTopicQuotas(db);
        const picked = [];
        let pos = 1;
        for (const quota of quotas) {
          const pool = shuffle((db.questions || []).filter((q) => q.unit_id === quota.unit_id));
          const chosen = pool.slice(0, quota.count);
          for (const q of chosen) {
            picked.push({
              id: q.id,
              unit_id: q.unit_id,
              position: pos++,
              option_order: shuffle((q.options || []).map((o) => o.id)),
              selected_option_id: null,
            });
          }
        }
        const now = Date.now();
        const examId = uuid();
        state.openExam = {
          id: examId,
          status: "in_progress",
          started_at: new Date(now).toISOString(),
          deadline: new Date(now + 45 * 60 * 1000).toISOString(),
          submitted_at: null,
          time_used: null,
          score: null,
          total: picked.length,
          passed: null,
          per_topic: null,
          questions: picked,
        };
        saveState(state);
        return jsonResp(examId, 200);
      }

      if (fn === "trainer_get_exam") {
        const ex = getExamById(body.p_exam_id, db, state, lang);
        if (!ex) return jsonResp({ message: "Exam not found" }, 404);
        return jsonResp(ex, 200);
      }

      if (fn === "trainer_save_exam_answer") {
        if (state.openExam && state.openExam.id === body.p_exam_id) {
          const q = (state.openExam.questions || []).find((x) => x.position === body.p_position);
          if (q) q.selected_option_id = body.p_option_id;
          saveState(state);
        }
        return jsonResp(undefined, 204);
      }

      if (fn === "trainer_exam_presence") {
        const dl =
          state.openExam && state.openExam.id === body.p_exam_id
            ? state.openExam.deadline
            : new Date(Date.now() + 45 * 60 * 1000).toISOString();
        return jsonResp({ deadline: dl }, 200);
      }

      if (fn === "trainer_submit_exam") {
        if (state.openExam && state.openExam.id === body.p_exam_id) {
          const exam = finalizeOpenExam(db, state);
          return jsonResp(buildExamView(exam, db, lang), 200);
        }
        const existing = getExamById(body.p_exam_id, db, state, lang);
        return jsonResp(existing || {}, existing ? 200 : 404);
      }

      return jsonResp({}, 200);
    }

    if (path.startsWith("/rest/v1/")) {
      const table = path.slice("/rest/v1/".length);
      const accept = headers.get("accept") || "";
      const wantSingle = accept.includes("application/vnd.pgrst.object+json");
      let rows = [];

      if (table === "courses") {
        rows = db.courses || [];
      } else if (table === "enrollments") {
        rows = (db.enrollments || []).map((e) => ({
          ...e,
          expires_at: null,
        }));
      } else if (table === "profiles") {
        rows = [{ ...(db.profile || {}), language: state.language || "en" }];
      } else if (table === "units") {
        rows = db.units || [];
      } else if (table === "pages") {
        rows = db.pages || [];
      } else if (table === "unit_progress") {
        rows = [];
      }

      const filtered = applyPostgrestQuery(rows, urlObj);
      if (wantSingle) {
        if (filtered.length === 0) return jsonResp(null, 200);
        return jsonResp(filtered[0], 200);
      }
      return jsonResp(filtered, 200);
    }

    return jsonResp({ error: "Not implemented in offline mode" }, 404);
  }

  window.fetch = function (input, init) {
    const isReq = typeof Request !== "undefined" && input instanceof Request;
    const urlStr = typeof input === "string" ? input : isReq ? input.url : input && input.href ? input.href : "";
    if (urlStr.startsWith(SUPABASE_HOST)) {
      return handleSupabaseRequest(urlStr, init, isReq ? input : null);
    }
    return origFetch(input, init);
  };
})();
