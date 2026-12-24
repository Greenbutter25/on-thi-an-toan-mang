(() => {
  "use strict";

  const STORAGE_KEY = "netshield-progress-v2";
  const SESSION_KEY = "netshield-session-v2";
  const HISTORY_KEY = "netshield-history-v2";
  const OVERRIDE_KEY = "netshield-answer-overrides-v2";
  const CUSTOM_NOTES_KEY = "netshield-custom-notes-v2";
  const LETTERS = ["A", "B", "C", "D", "E", "F"];

  const chapterMeta = {
    1: {
      code: "CHƯƠNG 01",
      shortNav: "Chương 1 · Nền tảng",
      title: "Giới thiệu An toàn mạng",
      color: "var(--cyan)",
      dotClass: "c1",
      description: "OSI & TCP/IP, 5 thuộc tính an toàn, mô hình 3D, phân tích rủi ro ALE, Lollipop/Onion và quản lý bảo mật.",
    },
    2: {
      code: "CHƯƠNG 02",
      shortNav: "Chương 2 · Giao thức",
      title: "Các nguy cơ & lỗ hổng bảo mật mạng",
      color: "var(--orange)",
      dotClass: "c2",
      description: "Cổng dịch vụ, HTTP Host Header & Smuggling, FTP/SFTP, SMTP/SPF/DKIM, DNS/DNSSEC, TCP/ICMP, RIP/OSPF/BGP & Switch.",
    },
    3: {
      code: "CHƯƠNG 03",
      shortNav: "Chương 3 · Tấn công",
      title: "Các kỹ thuật tấn công mạng",
      color: "var(--purple)",
      dotClass: "c3",
      description: "6 giai đoạn Ethical Hacking, Do thám DNS & Google Hacking, 6 kỹ thuật Port Scan (Nmap), Xâm nhập Wi-Fi & Kali Linux.",
    },
    4: {
      code: "ĐỀ CUỐI KỲ",
      shortNav: "Đề tổng hợp ATM_Final",
      title: "Đề tổng hợp cuối kỳ (ATM_Final & Chương 4)",
      color: "#128e6d",
      dotClass: "c4",
      description: "Bộ câu hỏi tổng hợp toàn môn & Chương 4 (Kế hoạch an toàn, Bản vá, Sao lưu, Proxy, Bảo mật HĐH/Di động, OWASP).",
    },
  };

  function getChapterInfo(ch) {
    return (
      chapterMeta[ch] || {
        code: `CHƯƠNG 0${ch}`,
        shortNav: `Chương ${ch}`,
        title: `Chương ${ch}`,
        color: "var(--cyan)",
        dotClass: "c1",
        description: "Bộ câu hỏi trắc nghiệm chuẩn hóa từ Google Doc.",
      }
    );
  }

  let questionOverrides = readJSON(OVERRIDE_KEY, {});
  let customChapterNotes = readJSON(CUSTOM_NOTES_KEY, {});
  const studyNotes = Array.isArray(window.STUDY_NOTES) ? window.STUDY_NOTES : [];

  const questions = (window.QUESTION_BANK || []).map((q) => ({
    ...q,
    sourceAnswers: [...q.answers],
  }));
  questions.forEach(applyQuestionOverride);

  const activeChapters = [...new Set(questions.map((q) => q.chapter))].sort((a, b) => a - b);

  // Ordered parts catalog
  const partsCatalog = [];
  const seenParts = new Set();
  for (const q of questions) {
    if (!seenParts.has(q.partId)) {
      seenParts.add(q.partId);
      partsCatalog.push({
        partId: q.partId,
        chapter: q.chapter,
        title: q.partTitle,
        topic: q.topic,
        count: questions.filter((item) => item.partId === q.partId).length,
      });
    }
  }

  const view = document.querySelector("#view");
  const setupDialog = document.querySelector("#setupDialog");
  const setupForm = document.querySelector("#setupForm");
  const setupMessage = document.querySelector("#setupMessage");
  const setupPartsContainer = document.querySelector("#setupPartsContainer");
  const setupQuickSelectBar = document.querySelector("#setupQuickSelectBar");
  const matchingPoolCountEl = document.querySelector("#matchingPoolCount");
  const setupCountInput = document.querySelector("#setupCountInput");
  const setupMinutesInput = document.querySelector("#setupMinutesInput");
  const setupTakeAll = document.querySelector("#setupTakeAll");
  const answerEditorDialog = document.querySelector("#answerEditorDialog");
  const answerEditorForm = document.querySelector("#answerEditorForm");
  const answerEditorOptions = document.querySelector("#answerEditorOptions");
  const answerEditorNote = document.querySelector("#answerEditorNote");
  const answerEditorMessage = document.querySelector("#answerEditorMessage");
  const quickNotesDialog = document.querySelector("#quickNotesDialog");
  const quickNotesTitle = document.querySelector("#quickNotesTitle");
  const quickNotesEyebrow = document.querySelector("#quickNotesEyebrow");
  const quickNotesBody = document.querySelector("#quickNotesBody");
  const topbarLabel = document.querySelector("#topbarLabel");
  const sidebarWrongBadge = document.querySelector("#sidebarWrongBadge");
  const sidebarBankLabel = document.querySelector("#sidebarBankLabel");
  const sidebarChaptersList = document.querySelector("#sidebarChaptersList");

  let route = "dashboard";
  let progress = readJSON(STORAGE_KEY, {});
  let history = readJSON(HISTORY_KEY, []);
  let session = readJSON(SESSION_KEY, null);
  let lastResult = null;
  let timerHandle = null;
  let editorQuestionId = null;

  let notesFilter = { chapter: "all", search: "", editingChapter: null };
  let bankFilters = {
    search: "",
    chapter: "all",
    partId: "all",
    state: "all",
    showAnswers: false,
  };

  function readJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function esc(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function equalAnswers(left = [], right = []) {
    const a = [...left].sort((x, y) => x - y);
    const b = [...right].sort((x, y) => x - y);
    return a.length === b.length && a.every((v, idx) => v === b[idx]);
  }

  function applyQuestionOverride(question) {
    const override = questionOverrides[question.id];
    const savedAnswers = Array.isArray(override?.answers)
      ? override.answers.filter((idx) => Number.isInteger(idx) && question.options[idx])
      : [];
    question.answers = savedAnswers.length ? [...savedAnswers] : [...question.sourceAnswers];
    question.type = question.answers.length > 1 || /chọn nhiều/i.test(question.question) ? "multiple" : "single";
    question.userNote = typeof override?.note === "string" ? override.note.trim() : "";
    question.hasAnswerOverride = savedAnswers.length > 0 && !equalAnswers(savedAnswers, question.sourceAnswers);
    question.hasUserOverride = question.hasAnswerOverride || Boolean(question.userNote);
    return question;
  }

  function isAttempted(q) {
    return (progress[q.id]?.attempts || 0) > 0;
  }
  function isCurrentlyWrong(q) {
    const p = progress[q.id];
    return Boolean(p && p.attempts > 0 && p.lastCorrect === false);
  }
  function isMastered(q) {
    const p = progress[q.id];
    return Boolean(p && p.attempts > 0 && p.lastCorrect === true);
  }
  function isMarked(q) {
    return Boolean(progress[q.id]?.marked);
  }

  function renderDynamicChrome() {
    if (sidebarBankLabel) {
      sidebarBankLabel.textContent = `Ngân hàng ${questions.length} câu`;
    }
    if (sidebarChaptersList) {
      sidebarChaptersList.innerHTML = activeChapters
        .map((ch) => {
          const info = getChapterInfo(ch);
          const count = questions.filter((q) => q.chapter === ch).length;
          return `
            <button class="chapter-link" type="button" data-chapter="${ch}">
              <span class="chapter-dot ${info.dotClass}"></span>
              <span>${esc(info.shortNav)}</span>
              <em>${count}</em>
            </button>`;
        })
        .join("");
      sidebarChaptersList.querySelectorAll("[data-chapter]").forEach((btn) => {
        btn.addEventListener("click", () => openSetup({ chapter: Number(btn.dataset.chapter) }));
      });
    }
    if (setupQuickSelectBar) {
      const c123Count = questions.filter((q) => q.chapter <= 3).length;
      setupQuickSelectBar.innerHTML = `
        <button type="button" class="chip-action" data-select-parts="all">Tất cả (${questions.length})</button>
        ${activeChapters.includes(4) ? `<button type="button" class="chip-action" data-select-parts="c123">Chương 1–3 (${c123Count})</button>` : ""}
        ${activeChapters.map((ch) => {
          const cnt = questions.filter((q) => q.chapter === ch).length;
          const label = ch === 4 ? `Đề cuối kỳ (${cnt})` : `C${ch} (${cnt})`;
          return `<button type="button" class="chip-action" data-select-parts="ch-${ch}">${label}</button>`;
        }).join("")}
      `;
      setupQuickSelectBar.querySelectorAll("[data-select-parts]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.selectParts;
          setupPartsContainer.querySelectorAll('input[name="partIds"]').forEach((inp) => {
            const p = partsCatalog.find((item) => item.partId === inp.value);
            if (!p) return;
            if (mode === "all") inp.checked = true;
            else if (mode === "c123") inp.checked = p.chapter <= 3;
            else if (mode.startsWith("ch-")) inp.checked = p.chapter === Number(mode.slice(3));
          });
          updateSetupPoolPreview();
        });
      });
    }
  }

  function updateSidebarBadges() {
    const wrongCount = questions.filter(isCurrentlyWrong).length;
    if (sidebarWrongBadge) {
      sidebarWrongBadge.hidden = wrongCount === 0;
      sidebarWrongBadge.textContent = String(wrongCount);
    }
  }

  function questionStateBadges(question) {
    const out = [];
    if (question.type === "multiple") out.push('<span class="badge multi">CHỌN NHIỀU</span>');
    if (isCurrentlyWrong(question)) out.push('<span class="badge wrong-badge">ĐANG SAI</span>');
    else if (isMastered(question)) out.push('<span class="badge done-badge">ĐÃ ĐÚNG</span>');
    if (isMarked(question)) out.push('<span class="badge starred-badge">★ ĐÁNH DẤU</span>');
    if (question.hasUserOverride) out.push('<span class="badge local-edit">GHI CHÚ RIÊNG</span>');
    return out.join("");
  }

  function formatTime(totalSeconds) {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function setRoute(nextRoute) {
    stopTimer();
    route = nextRoute;
    document.querySelectorAll("[data-route]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.route === route);
    });
    const labels = {
      dashboard: `HỆ THỐNG ÔN THI · ${questions.length} CÂU CHUẨN HÓA TỪ GOOGLE DOC`,
      notes: "SỔ TAY NỘI DUNG CẦN NHỚ · CHƯƠNG 1 – CHƯƠNG 4",
      bank: `NGÂN HÀNG CÂU HỎI · ${questions.length} CÂU CÓ ĐÁP ÁN & GIẢI THÍCH`,
      progress: "CÂU HAY SAI · ĐÁNH DẤU & PHÂN TÍCH TIẾN ĐỘ",
      study: "PHIÊN LÀM BÀI ĐANG DIỄN RA",
      result: "KẾT QUẢ & ĐỐI CHIẾU ĐÁP ÁN CHI TIẾT",
    };
    topbarLabel.textContent = labels[route] || labels.dashboard;
    updateSidebarBadges();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function render() {
    if (route === "dashboard") renderDashboard();
    else if (route === "notes") renderNotes();
    else if (route === "bank") renderBank();
    else if (route === "progress") renderProgress();
    else if (route === "study") renderStudy();
    else if (route === "result") renderResult();
  }

  // ==================== DASHBOARD ====================
  function renderDashboard() {
    const attemptedCount = questions.filter(isAttempted).length;
    const masteredCount = questions.filter(isMastered).length;
    const wrongPool = questions.filter(isCurrentlyWrong);
    const markedPool = questions.filter(isMarked);
    const unseenPool = questions.filter((q) => !isAttempted(q));
    const multiPool = questions.filter((q) => q.type === "multiple");
    const accuracy = attemptedCount ? Math.round((masteredCount / attemptedCount) * 100) : 0;
    const finalQuestions = questions.filter((q) => q.chapter === 4);

    view.innerHTML = `
      <section class="hero-grid">
        <article class="hero-card">
          <p class="eyebrow">NETWORK SECURITY · FULL EXAM SYSTEM</p>
          <h2>Ôn trọn lý thuyết, <em>làm chủ ${questions.length} câu.</em></h2>
          <p>Đồng bộ đầy đủ Chương 1, Chương 2, Chương 3${finalQuestions.length ? ` và Đề tổng hợp cuối kỳ ATM_Final (${finalQuestions.length} câu)` : ""} từ Google Doc của bạn — kèm Sổ tay Nội dung cần nhớ Chương 1–4, thi thử bấm giờ đảo đáp án A/B/C/D và chế độ cày riêng câu sai.</p>
          <div class="hero-actions">
            <button class="primary-button" type="button" data-open-setup>Tạo đề luyện / thi thử <span>→</span></button>
            <button class="secondary-button" type="button" data-mock-final>
              ${finalQuestions.length ? "Thi thử Đề cuối kỳ 50 câu / 50p" : "Thi thử 40 câu / 45p (Đảo A-D)"}
            </button>
            <button class="ghost-button" type="button" data-route="notes">✦ Sổ tay Nội dung cần nhớ</button>
          </div>
        </article>
        <div class="metric-stack">
          <article class="metric-card" style="--accent:var(--cyan)">
            <small>ĐỘ PHỦ NGÂN HÀNG</small>
            <strong>${attemptedCount}/${questions.length}</strong>
            <span>câu đã luyện (${questions.length ? Math.round((attemptedCount / questions.length) * 100) : 0}%)</span>
          </article>
          <article class="metric-card" style="--accent:var(--acid)">
            <small>ĐỘ CHÍNH XÁC HIỆN TẠI</small>
            <strong>${accuracy}%</strong>
            <span>${masteredCount} câu làm đúng gần nhất</span>
          </article>
          <article class="metric-card" style="--accent:var(--orange)">
            <small>CẦN ÔN LẠI NGAY</small>
            <strong>${wrongPool.length}</strong>
            <span>câu đang sai · ${markedPool.length} câu đánh dấu ★</span>
          </article>
        </div>
      </section>

      <section class="drill-strip" aria-label="Chế độ ôn nhanh">
        <button class="drill-card" type="button" data-quick-pool="wrong" ${wrongPool.length ? "" : "disabled"}>
          <div><b>Cày lại câu đang sai</b><small>${wrongPool.length ? "Làm lại đến khi đúng 100%" : "Chưa có câu sai nào"}</small></div>
          <span class="drill-count danger">${wrongPool.length}</span>
        </button>
        <button class="drill-card" type="button" data-quick-pool="marked" ${markedPool.length ? "" : "disabled"}>
          <div><b>Ôn câu đánh dấu ★</b><small>${markedPool.length ? "Các câu bạn gắn sao lưu ý" : "Bấm ★ khi học để lưu câu khó"}</small></div>
          <span class="drill-count amber">${markedPool.length}</span>
        </button>
        <button class="drill-card" type="button" data-quick-pool="unseen" ${unseenPool.length ? "" : "disabled"}>
          <div><b>Học tiếp câu chưa làm</b><small>${unseenPool.length ? "Phủ kín 100% ngân hàng đề" : `Đã hoàn thành hết ${questions.length} câu!`}</small></div>
          <span class="drill-count cyan">${unseenPool.length}</span>
        </button>
        <button class="drill-card" type="button" data-quick-pool="multi">
          <div><b>Luyện câu chọn nhiều</b><small>Nhóm câu dễ mất điểm nhất</small></div>
          <span class="drill-count purple">${multiPool.length}</span>
        </button>
      </section>

      <div class="section-head">
        <div>
          <p class="eyebrow">LỘ TRÌNH THEO CHƯƠNG &amp; ĐỀ TỔNG HỢP CUỐI KỲ</p>
          <h2>Chọn học lý thuyết hoặc vào làm ngay từng phần nhỏ</h2>
        </div>
        <button class="text-button" type="button" data-route="bank">Tra cứu toàn bộ ${questions.length} câu →</button>
      </div>

      <section class="chapters-two-col">
        ${activeChapters.map((ch) => {
          const info = getChapterInfo(ch);
          const chQuestions = questions.filter((q) => q.chapter === ch);
          const chDone = chQuestions.filter(isAttempted).length;
          const chRight = chQuestions.filter(isMastered).length;
          const pct = chQuestions.length ? Math.round((chDone / chQuestions.length) * 100) : 0;
          const chParts = partsCatalog.filter((p) => p.chapter === ch);
          const actionLabel = ch === 4 ? "Luyện Đề cuối kỳ" : `Luyện cả Chương ${ch}`;
          const noteLabel = ch === 4 ? "✦ Lý thuyết C4 & Cuối kỳ" : `✦ Nội dung cần nhớ C${ch}`;
          return `
            <article class="chapter-panel" style="--accent:${info.color}">
              <div class="chapter-panel-top">
                <div>
                  <span class="chapter-tag">${esc(info.code)} · ${chQuestions.length} CÂU</span>
                  <h3>${esc(info.title)}</h3>
                  <p>${esc(info.description)}</p>
                </div>
              </div>

              <div>
                <div class="progress-track"><i style="width:${pct}%"></i></div>
                <div class="chapter-meta">
                  <span>Đã học ${chDone}/${chQuestions.length} câu · Đúng ${chRight}</span>
                  <span>${pct}%</span>
                </div>
              </div>

              <div class="chapter-panel-actions">
                <button class="primary-button compact-btn" type="button" data-practice-chapter="${ch}">${actionLabel} <span>→</span></button>
                <button class="ghost-button compact-btn" type="button" data-jump-notes="${ch}">${noteLabel}</button>
              </div>

              <div class="part-list">
                ${chParts.map((part) => {
                  const pQs = questions.filter((q) => q.partId === part.partId);
                  const pDone = pQs.filter(isAttempted).length;
                  const pWrong = pQs.filter(isCurrentlyWrong).length;
                  return `
                    <button class="part-item" type="button" data-start-part="${esc(part.partId)}">
                      <div>
                        <b>${esc(part.title)}</b>
                        <small>${part.count} câu · Đã làm ${pDone}/${part.count}${pWrong ? ` · Đang sai ${pWrong}` : ""}</small>
                      </div>
                      <span class="part-go">Làm ngay →</span>
                    </button>`;
                }).join("")}
              </div>
            </article>`;
        }).join("")}
      </section>
    `;

    view.querySelector("[data-open-setup]").addEventListener("click", () => openSetup());
    view.querySelector("[data-mock-final]").addEventListener("click", () => {
      const targetPartIds = finalQuestions.length
        ? partsCatalog.filter((p) => p.chapter === 4).map((p) => p.partId)
        : partsCatalog.map((p) => p.partId);
      startSession({
        mode: "exam",
        poolType: "all",
        partIds: targetPartIds,
        count: finalQuestions.length ? 50 : 40,
        minutes: finalQuestions.length ? 50 : 45,
        shuffleQuestions: true,
        shuffleOptions: true,
      });
    });

    view.querySelectorAll("[data-quick-pool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.quickPool;
        let pool = [];
        if (type === "wrong") pool = questions.filter(isCurrentlyWrong);
        if (type === "marked") pool = questions.filter(isMarked);
        if (type === "unseen") pool = questions.filter((q) => !isAttempted(q));
        if (type === "multi") pool = questions.filter((q) => q.type === "multiple");
        if (!pool.length) return;
        startSession(
          {
            mode: "learn",
            poolType: type,
            partIds: partsCatalog.map((p) => p.partId),
            count: Math.min(pool.length, 60),
            minutes: 45,
            shuffleQuestions: type !== "unseen",
            shuffleOptions: true,
          },
          pool.slice(0, type === "unseen" ? 50 : pool.length)
        );
      });
    });

    view.querySelectorAll("[data-practice-chapter]").forEach((btn) => {
      btn.addEventListener("click", () => openSetup({ chapter: Number(btn.dataset.practiceChapter) }));
    });
    view.querySelectorAll("[data-jump-notes]").forEach((btn) => {
      btn.addEventListener("click", () => {
        notesFilter.chapter = btn.dataset.jumpNotes;
        setRoute("notes");
      });
    });
    view.querySelectorAll("[data-start-part]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const partId = btn.dataset.startPart;
        const pool = questions.filter((q) => q.partId === partId);
        startSession(
          {
            mode: "learn",
            poolType: "all",
            partIds: [partId],
            count: pool.length,
            minutes: Math.max(15, pool.length),
            shuffleQuestions: false,
            shuffleOptions: false,
          },
          pool
        );
      });
    });

    wireRouteButtons(view);
  }

  // ==================== STUDY NOTES ====================
  function renderNotesSectionHTML(section, searchLower = "") {
    const isFinalOverview = section.partId === "CF-P1";
    const partQuestions = isFinalOverview
      ? questions.filter((q) => q.chapter === 4)
      : questions.filter((q) => q.partId === section.partId);
    const partCount = partQuestions.length;
    const btnLabel = isFinalOverview ? `Luyện Đề cuối kỳ (${partCount} câu)` : `Luyện ${partCount} câu phần này`;

    return `
      <article class="note-section-card">
        <div class="note-section-top">
          <div>
            <span class="badge verified">${esc(section.badge)}</span>
            <h3>${esc(section.title)}</h3>
            <p>${esc(section.summary)}</p>
          </div>
          ${partCount ? `<button class="primary-button compact-btn" type="button" data-practice-part="${esc(section.partId)}">${btnLabel} <span>→</span></button>` : ""}
        </div>

        ${section.bullets?.length ? `<ul class="note-bullets">${section.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}

        ${(section.tables || []).map((tbl) => {
          const rows = searchLower
            ? tbl.rows.filter(
                (r) =>
                  r.some((cell) => cell.toLocaleLowerCase("vi").includes(searchLower)) ||
                  tbl.caption.toLocaleLowerCase("vi").includes(searchLower)
              )
            : tbl.rows;
          if (!rows.length) return "";
          return `
            <div class="note-table-wrap">
              <div class="note-table-caption">${esc(tbl.caption)}</div>
              <table class="note-table">
                <thead><tr>${tbl.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
                <tbody>
                  ${rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}
                </tbody>
              </table>
            </div>`;
        }).join("")}

        ${section.traps?.length ? `
          <div class="traps-box">
            <strong>⚠ BẪY TRẮC NGHIỆM &amp; TỪ KHÓA NGUYÊN VĂN SLIDE CẦN NHỚ</strong>
            <ul>${section.traps.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          </div>` : ""}
      </article>`;
  }

  function renderNotes() {
    const qLower = notesFilter.search.trim().toLocaleLowerCase("vi");
    const visibleChapters = studyNotes.filter(
      (ch) => notesFilter.chapter === "all" || String(ch.chapter) === String(notesFilter.chapter)
    );

    view.innerHTML = `
      <header class="page-head">
        <div>
          <p class="eyebrow">STUDY NOTEBOOK · TÓM TẮT TRỌNG TÂM CHƯƠNG 1 – 4</p>
          <h1>Nội dung cần nhớ theo từng chương.</h1>
          <p>Hệ thống đầy đủ kiến thức Chương 1 (OSI/TCP-IP, 3D, ALE, Onion), Chương 2 (HTTP, FTP, SMTP, DNS, TCP/ICMP, RIP/OSPF/BGP, Switch), Chương 3 (Ethical Hacking, Do thám DNS, Nmap Port Scan, Wi-Fi Kali Linux) và Chương 4 / Đề cuối kỳ.</p>
        </div>
        <div class="head-actions">
          <button class="primary-button" type="button" data-open-setup>Vào luyện trắc nghiệm <span>→</span></button>
        </div>
      </header>

      <div class="toolbar">
        <div class="notes-tabs" style="margin-bottom:0">
          <button class="tab-pill ${notesFilter.chapter === "all" ? "is-active" : ""}" type="button" data-note-ch="all">Tất cả (C1–C4)</button>
          ${studyNotes.map((ch) => `
            <button class="tab-pill ${String(notesFilter.chapter) === String(ch.chapter) ? "is-active" : ""}" type="button" data-note-ch="${ch.chapter}">
              ${ch.chapter === 4 ? "Chương 4 & Cuối kỳ" : `Chương ${ch.chapter}`}
            </button>
          `).join("")}
        </div>
        <label class="search-box">
          <input id="notesSearch" type="search" placeholder="Tìm nhanh cổng, OSPF, RIP 15 hop, XMASScan, airmon-ng, Incremental, Proxy..." value="${esc(notesFilter.search)}" />
        </label>
      </div>

      ${visibleChapters.map((ch) => {
        const filteredSections = qLower
          ? ch.sections.filter((sec) => JSON.stringify(sec).toLocaleLowerCase("vi").includes(qLower))
          : ch.sections;
        const userNoteText = customChapterNotes[ch.chapter] || "";
        const isEditing = notesFilter.editingChapter === ch.chapter;

        return `
          <section class="notes-chapter-block">
            <div class="notes-chapter-head">
              <div>
                <span class="chapter-tag" style="--accent:${getChapterInfo(ch.chapter).color}">${esc(ch.code)}</span>
                <h2>${esc(ch.title)}</h2>
                <p>${esc(ch.subtitle)}</p>
              </div>
              <div class="notes-links">
                <a class="ghost-button compact-btn" href="${esc(ch.slideUrl)}" target="_blank" rel="noopener">Mở Slide C${ch.chapter} ↗</a>
                <a class="ghost-button compact-btn" href="${esc(ch.bookUrl)}" target="_blank" rel="noopener">Giáo trình PDF ↗</a>
                ${activeChapters.includes(ch.chapter) ? `<button class="secondary-button compact-btn" type="button" data-practice-ch-all="${ch.chapter}">${ch.chapter === 4 ? "Làm Đề cuối kỳ →" : `Làm đề Chương ${ch.chapter} →`}</button>` : ""}
              </div>
            </div>

            <div class="quick-facts-grid">
              ${ch.quickFacts.map((f) => `
                <div class="fact-pill">
                  <small>${esc(f.label)}</small>
                  <strong>${esc(f.value)}</strong>
                  <span>${esc(f.hint)}</span>
                </div>`).join("")}
            </div>

            <div class="custom-notebook-box">
              <div class="custom-notebook-head">
                <div>
                  <strong>📓 Ghi chú bổ sung từ NotebookLM / Cá nhân — ${ch.chapter === 4 ? "Chương 4 & Cuối kỳ" : `Chương ${ch.chapter}`}</strong>
                  <small>Dán tóm tắt từ NotebookLM hoặc ghi mẹo nhớ riêng của bạn (lưu tự động trên trình duyệt).</small>
                </div>
                <button class="ghost-button compact-btn" type="button" data-edit-custom-note="${ch.chapter}">
                  ${isEditing ? "Đóng khung sửa" : userNoteText ? "✎ Sửa ghi chú" : "+ Thêm ghi chú NotebookLM"}
                </button>
              </div>
              ${isEditing ? `
                <div class="custom-notebook-editor">
                  <textarea id="customNoteInput-${ch.chapter}" placeholder="Dán nội dung cần nhớ từ NotebookLM vào đây...">${esc(userNoteText)}</textarea>
                  <div style="display:flex;gap:8px;justify-content:flex-end">
                    <button class="primary-button compact-btn" type="button" data-save-custom-note="${ch.chapter}">Lưu ghi chú ✓</button>
                  </div>
                </div>` : userNoteText ? `<div class="custom-notebook-content">${esc(userNoteText)}</div>` : ""}
            </div>

            ${filteredSections.length
              ? filteredSections.map((sec) => renderNotesSectionHTML(sec, qLower)).join("")
              : `<div class="empty-state" style="margin-top:16px"><strong>Không khớp từ khóa tìm kiếm</strong>Thử từ khóa khác như OSI, OSPF, SYNScan, Aircrack, Incremental...</div>`}
          </section>`;
      }).join("")}
    `;

    view.querySelector("[data-open-setup]").addEventListener("click", () => openSetup());
    view.querySelectorAll("[data-note-ch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        notesFilter.chapter = btn.dataset.noteCh;
        renderNotes();
      });
    });

    const searchInput = view.querySelector("#notesSearch");
    searchInput.addEventListener("input", (e) => {
      notesFilter.search = e.target.value;
      renderNotes();
      requestAnimationFrame(() => {
        const el = view.querySelector("#notesSearch");
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    });

    view.querySelectorAll("[data-edit-custom-note]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = Number(btn.dataset.editCustomNote);
        notesFilter.editingChapter = notesFilter.editingChapter === ch ? null : ch;
        renderNotes();
      });
    });
    view.querySelectorAll("[data-save-custom-note]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = Number(btn.dataset.saveCustomNote);
        const val = view.querySelector(`#customNoteInput-${ch}`)?.value.trim() || "";
        if (val) customChapterNotes[ch] = val;
        else delete customChapterNotes[ch];
        writeJSON(CUSTOM_NOTES_KEY, customChapterNotes);
        notesFilter.editingChapter = null;
        renderNotes();
      });
    });

    view.querySelectorAll("[data-practice-part]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const partId = btn.dataset.practicePart;
        if (partId === "CF-P1") {
          openSetup({ chapter: 4 });
          return;
        }
        const pool = questions.filter((q) => q.partId === partId);
        startSession(
          {
            mode: "learn",
            poolType: "all",
            partIds: [partId],
            count: pool.length,
            minutes: Math.max(15, pool.length),
            shuffleQuestions: false,
            shuffleOptions: true,
          },
          pool
        );
      });
    });

    view.querySelectorAll("[data-practice-ch-all]").forEach((btn) => {
      btn.addEventListener("click", () => openSetup({ chapter: Number(btn.dataset.practiceChAll) }));
    });
  }

  function openQuickNotesModal(chapter, partId = null) {
    const chNote = studyNotes.find((n) => n.chapter === chapter) || studyNotes[0];
    if (!chNote) return;
    const matched = partId ? chNote.sections.filter((s) => s.partId === partId) : [];
    const sections = matched.length ? matched : chNote.sections;
    quickNotesEyebrow.textContent = `${chNote.code} · TRA CỨU NHANH KHI LÀM BÀI`;
    quickNotesTitle.textContent = chNote.title;
    const customText = customChapterNotes[chapter]
      ? `<div class="custom-notebook-box" style="margin-top:0"><strong>📓 Ghi chú riêng</strong><div class="custom-notebook-content">${esc(customChapterNotes[chapter])}</div></div>`
      : "";
    quickNotesBody.innerHTML = `
      ${customText}
      ${sections.map((sec) => renderNotesSectionHTML(sec)).join("")}
    `;
    quickNotesBody.querySelectorAll("[data-practice-part]").forEach((b) => b.remove());
    quickNotesDialog.showModal();
  }

  // ==================== SETUP & SESSION ====================
  function renderSetupPartsSelector(selectedPartIds) {
    setupPartsContainer.innerHTML = partsCatalog
      .map(
        (part) => `
      <label class="part-check">
        <input type="checkbox" name="partIds" value="${esc(part.partId)}" ${selectedPartIds.includes(part.partId) ? "checked" : ""} />
        <div>
          <b>${part.chapter === 4 ? "CK" : `C${part.chapter}`} · ${esc(part.topic)}</b>
          <small>${esc(part.title)} (${part.count} câu)</small>
        </div>
      </label>
    `
      )
      .join("");
    setupPartsContainer.querySelectorAll('input[name="partIds"]').forEach((inp) => {
      inp.addEventListener("change", updateSetupPoolPreview);
    });
  }

  function getFilteredSetupPool() {
    const data = new FormData(setupForm);
    const partIds = data.getAll("partIds");
    const poolType = data.get("poolType") || "all";
    let pool = questions.filter((q) => partIds.includes(q.partId));
    if (poolType === "unseen") pool = pool.filter((q) => !isAttempted(q));
    if (poolType === "wrong") pool = pool.filter(isCurrentlyWrong);
    if (poolType === "marked") pool = pool.filter(isMarked);
    if (poolType === "multi") pool = pool.filter((q) => q.type === "multiple");
    return pool;
  }

  function updateSetupPoolPreview() {
    const pool = getFilteredSetupPool();
    matchingPoolCountEl.textContent = String(pool.length);
    setupCountInput.max = String(Math.max(1, pool.length));
    if (setupTakeAll.checked && pool.length > 0) {
      setupCountInput.value = pool.length;
    } else if (Number(setupCountInput.value) > pool.length && pool.length > 0) {
      setupCountInput.value = pool.length;
    }
  }

  function openSetup(opts = {}) {
    setupMessage.textContent = "";
    setupForm.reset();
    setupForm.elements.mode.value = opts.mode || "learn";
    setupForm.elements.poolType.value = opts.poolType || "all";
    setupForm.elements.shuffleQuestions.checked = opts.shuffleQuestions ?? true;
    setupForm.elements.shuffleOptions.checked = opts.shuffleOptions ?? true;

    let selectedPartIds = partsCatalog.map((p) => p.partId);
    if (opts.partIds?.length) selectedPartIds = opts.partIds;
    else if (opts.chapter) selectedPartIds = partsCatalog.filter((p) => p.chapter === opts.chapter).map((p) => p.partId);

    renderSetupPartsSelector(selectedPartIds);
    setupTakeAll.checked = Boolean(opts.takeAll);
    setupCountInput.disabled = setupTakeAll.checked;
    setupCountInput.value = opts.count || 30;
    setupMinutesInput.value = opts.minutes || 35;
    updateSetupPoolPreview();
    setupDialog.showModal();
  }

  function buildOptionOrder(question, shouldShuffle) {
    const idxs = question.options.map((_, i) => i);
    return shouldShuffle ? shuffle(idxs) : idxs;
  }

  function startSession(config, explicitQuestions = null) {
    let pool = explicitQuestions
      ? [...explicitQuestions]
      : questions.filter((q) => config.partIds.includes(q.partId));

    if (!explicitQuestions) {
      if (config.poolType === "unseen") pool = pool.filter((q) => !isAttempted(q));
      if (config.poolType === "wrong") pool = pool.filter(isCurrentlyWrong);
      if (config.poolType === "marked") pool = pool.filter(isMarked);
      if (config.poolType === "multi") pool = pool.filter((q) => q.type === "multiple");
    }

    if (!pool.length) {
      setupMessage.textContent = "Không có câu hỏi nào khớp bộ lọc hiện tại. Hãy chọn thêm Chương/Phần hoặc đổi nguồn câu hỏi.";
      return;
    }

    if (config.shuffleQuestions) pool = shuffle(pool);
    const chosen = pool.slice(0, Math.min(config.count, pool.length));

    const optionOrders = {};
    chosen.forEach((q) => {
      optionOrders[q.id] = buildOptionOrder(q, Boolean(config.shuffleOptions));
    });

    const now = Date.now();
    session = {
      mode: config.mode,
      questionIds: chosen.map((q) => q.id),
      optionOrders,
      shuffleOptions: Boolean(config.shuffleOptions),
      index: 0,
      answers: {},
      checked: {},
      startedAt: now,
      minutes: config.minutes,
      deadline: config.mode === "learn" ? null : now + config.minutes * 60_000,
    };
    writeJSON(SESSION_KEY, session);
    if (setupDialog.open) setupDialog.close();
    setRoute("study");
  }

  function currentQuestion() {
    if (!session) return null;
    return questions.find((q) => q.id === session.questionIds[session.index]);
  }

  function getOptionOrder(question, orderMap = session?.optionOrders) {
    const saved = orderMap?.[question.id];
    if (Array.isArray(saved) && saved.length === question.options.length) return saved;
    return question.options.map((_, i) => i);
  }

  function formatDisplayedAnswers(question, origIndexes = [], orderMap = session?.optionOrders) {
    const order = getOptionOrder(question, orderMap);
    const pairs = origIndexes
      .map((origIdx) => {
        const displayPos = order.indexOf(origIdx);
        const opt = question.options[origIdx];
        if (!opt) return null;
        const letter = LETTERS[displayPos >= 0 ? displayPos : origIdx] || opt.label;
        return { pos: displayPos >= 0 ? displayPos : origIdx, text: `${letter}. ${opt.text}` };
      })
      .filter(Boolean)
      .sort((a, b) => a.pos - b.pos);
    return pairs.map((p) => p.text).join("; ");
  }

  // ==================== STUDY VIEW ====================
  function renderStudy() {
    if (!session) return setRoute("dashboard");
    const question = currentQuestion();
    if (!question) return finishSession();

    const order = getOptionOrder(question);
    const selected = session.answers[question.id] || [];
    const checked = Boolean(session.checked[question.id]);
    const isExam = session.mode === "exam";
    const isCorrect = checked && equalAnswers(selected, question.answers);
    const answeredCount = session.questionIds.filter((id) => (session.answers[id] || []).length > 0).length;
    const pct = Math.round((answeredCount / session.questionIds.length) * 100);
    const marked = isMarked(question);
    const chBadgeLabel = question.chapter === 4 ? "ĐỀ CUỐI KỲ" : `CHƯƠNG ${question.chapter}`;

    view.innerHTML = `
      <section class="study-shell">
        <div class="study-top">
          <div class="study-progress">
            <div class="study-progress-head">
              <span>${modeLabel(session.mode)} · CÂU ${session.index + 1}/${session.questionIds.length} · ĐÃ TRẢ LỜI ${answeredCount}/${session.questionIds.length}</span>
              <span>${pct}%</span>
            </div>
            <div class="progress-track"><i style="width:${pct}%;background:var(--cyan)"></i></div>
          </div>
          ${session.mode === "learn" ? "" : '<div class="timer-box" id="timerBox"><small>THỜI GIAN CÒN LẠI</small><strong id="timerValue">--:--</strong></div>'}
        </div>

        ${renderQuestionGrid()}

        <article class="question-card">
          <div class="question-head">
            <div class="question-badges">
              <span class="badge" style="background:#e7e4da">${chBadgeLabel}</span>
              <span class="badge verified">${esc(question.topic)}</span>
              ${question.type === "multiple" ? '<span class="badge multi">CHỌN NHIỀU ĐÁP ÁN</span>' : ""}
              ${session.shuffleOptions ? '<span class="badge shuffled-badge">ĐÃ ĐẢO A/B/C/D</span>' : ""}
              ${question.hasUserOverride ? '<span class="badge local-edit">ĐÃ TÙY CHỈNH</span>' : ""}
            </div>
            <div class="question-tools">
              ${isExam ? "" : `<button class="tool-btn" type="button" id="quickTheoryBtn" title="Xem nhanh Nội dung cần nhớ">✦ Lý thuyết</button>`}
              ${isExam ? "" : `<button class="tool-btn" type="button" id="editAnswerBtn" title="Sửa đáp án hoặc thêm ghi chú">✎ Ghi chú</button>`}
              <button class="tool-btn ${marked ? "is-marked" : ""}" type="button" id="markQuestionBtn" title="Đánh dấu sao câu này (Phím S)">
                ${marked ? "★ Đã lưu" : "☆ Đánh dấu"}
              </button>
            </div>
          </div>

          <div class="question-body">
            <span class="question-number">${esc(question.id)} · ${esc(question.partTitle)}</span>
            <h2>${esc(question.question)}</h2>
            ${question.type === "multiple" ? `<div class="multi-hint">💡 Câu hỏi nhiều lựa chọn — Hãy tích tất cả các phương án đúng rồi bấm Kiểm tra.</div>` : ""}

            <div class="options">
              ${order.map((origIdx, displayPos) => {
                const option = question.options[origIdx];
                const displayLetter = LETTERS[displayPos] || option.label;
                const isSelected = selected.includes(origIdx);
                const correctClass = checked && !isExam && question.answers.includes(origIdx) ? "is-correct" : "";
                const wrongClass = checked && !isExam && isSelected && !question.answers.includes(origIdx) ? "is-wrong" : "";
                return `
                  <button class="option-button ${isSelected ? "is-selected" : ""} ${correctClass} ${wrongClass}" type="button" data-orig-option="${origIdx}" ${checked && !isExam ? "disabled" : ""}>
                    <span class="option-key">${esc(displayLetter)}</span>
                    <span class="option-text">${esc(option.text)}</span>
                  </button>`;
              }).join("")}
            </div>
          </div>

          <div class="question-actions">
            <div style="display:flex;gap:8px">
              <button class="ghost-button" type="button" id="exitSession">Thoát tạm</button>
              ${session.questionIds.length > 1 ? `<button class="ghost-button" type="button" id="submitEarlyBtn">${isExam ? "Nộp bài ngay" : "Kết thúc & Xem tổng kết"}</button>` : ""}
            </div>
            <div class="right">
              ${session.index > 0 ? '<button class="ghost-button" type="button" id="previousQuestion">← Câu trước</button>' : ""}
              ${!isExam && !checked
                ? `<button class="primary-button" type="button" id="checkAnswer" ${selected.length ? "" : "disabled"}>Kiểm tra đáp án <span>✓</span></button>`
                : `<button class="primary-button" type="button" id="nextQuestion">${session.index === session.questionIds.length - 1 ? (isExam ? "Nộp bài" : "Xem kết quả") : "Câu tiếp theo"} <span>→</span></button>`}
            </div>
          </div>
        </article>

        ${checked && !isExam ? renderExplanation(question, selected, isCorrect, session.optionOrders) : ""}
      </section>
    `;

    view.querySelectorAll("[data-orig-option]").forEach((btn) => {
      btn.addEventListener("click", () => selectOption(question, Number(btn.dataset.origOption)));
    });
    view.querySelector("#quickTheoryBtn")?.addEventListener("click", () => openQuickNotesModal(question.chapter, question.partId));
    view.querySelector("#editAnswerBtn")?.addEventListener("click", () => openAnswerEditor(question));
    view.querySelector("#markQuestionBtn").addEventListener("click", () => toggleMark(question.id));
    view.querySelector("#exitSession").addEventListener("click", () => setRoute("dashboard"));
    view.querySelector("#submitEarlyBtn")?.addEventListener("click", () => {
      if (isExam) {
        const unanswered = session.questionIds.filter((id) => !(session.answers[id] || []).length).length;
        if (unanswered > 0 && !window.confirm(`Bạn còn ${unanswered} câu chưa chọn đáp án. Vẫn nộp bài ngay?`)) return;
      }
      finishSession();
    });
    view.querySelector("#previousQuestion")?.addEventListener("click", () => moveQuestion(-1));
    view.querySelector("#checkAnswer")?.addEventListener("click", checkCurrentAnswer);
    view.querySelector("#nextQuestion")?.addEventListener("click", () => {
      if (session.index === session.questionIds.length - 1) finishSession();
      else moveQuestion(1);
    });
    view.querySelectorAll("[data-question-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        session.index = Number(btn.dataset.questionIndex);
        saveSessionAndRender();
      });
    });

    if (session.mode !== "learn") startTimer();
  }

  function renderQuestionGrid() {
    const isExam = session.mode === "exam";
    return `
      <div class="question-grid" aria-label="Bảng chuyển nhanh câu hỏi">
        ${session.questionIds.map((id, idx) => {
          const q = questions.find((item) => item.id === id);
          const sel = session.answers[id] || [];
          const chk = Boolean(session.checked[id]);
          let stateClass = "";
          if (!isExam && chk && q) {
            stateClass = equalAnswers(sel, q.answers) ? "is-right" : "is-wrong-cell";
          } else if (sel.length) {
            stateClass = "is-answered";
          }
          const classes = [
            idx === session.index ? "is-current" : "",
            stateClass,
            progress[id]?.marked ? "is-marked" : "",
          ].filter(Boolean).join(" ");
          return `<button type="button" class="${classes}" data-question-index="${idx}">${idx + 1}</button>`;
        }).join("")}
      </div>`;
  }

  function renderExplanation(question, selected, isCorrect, orderMap = null) {
    const answerText = formatDisplayedAnswers(question, question.answers, orderMap);
    const selectedText = selected.length ? formatDisplayedAnswers(question, selected, orderMap) : "Chưa trả lời";

    return `
      <section class="explanation">
        <div class="explanation-result ${isCorrect ? "correct" : "wrong"}">
          <i>${isCorrect ? "✓" : "✕"}</i>
          <div>
            <strong>${isCorrect ? "Chính xác!" : "Chưa chính xác — Hãy xem kỹ giải thích bên dưới"}</strong>
            <p>Đáp án đúng: ${esc(answerText)}</p>
            <small>Lựa chọn của bạn: ${esc(selectedText)}</small>
          </div>
        </div>
        <div class="explanation-copy">
          ${question.userNote ? `<div class="user-note"><b>📌 Ghi chú cá nhân của bạn</b><p>${esc(question.userNote)}</p></div>` : ""}
          <h3>Giải thích theo Slide &amp; Giáo trình</h3>
          <p>${esc(question.explanation)}</p>
          ${question.whyWrong ? `<div class="why-wrong"><b>⚠ Lưu ý bẫy phương án nhiễu</b><p>${esc(question.whyWrong)}</p></div>` : ""}
          ${question.materials?.length ? `
            <div class="material-links">
              ${question.materials.map((m) => `<a class="material-link" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.label)} ↗</a>`).join("")}
            </div>` : ""}
        </div>
      </section>`;
  }

  function selectOption(question, origOptionIndex) {
    if (!session) return;
    if (session.mode !== "exam" && session.checked[question.id]) return;
    const selected = session.answers[question.id] || [];
    if (question.type === "multiple") {
      session.answers[question.id] = selected.includes(origOptionIndex)
        ? selected.filter((item) => item !== origOptionIndex)
        : [...selected, origOptionIndex];
    } else {
      session.answers[question.id] = [origOptionIndex];
    }
    saveSessionAndRender();
  }

  function checkCurrentAnswer() {
    const question = currentQuestion();
    if (!question) return;
    const selected = session.answers[question.id] || [];
    if (!selected.length) return;
    session.checked[question.id] = true;
    recordAttempt(question, equalAnswers(selected, question.answers));
    saveSessionAndRender();
  }

  function recordAttempt(question, isCorrect) {
    const prev = progress[question.id] || { attempts: 0, correct: 0, wrong: 0, marked: false };
    progress[question.id] = {
      ...prev,
      attempts: (prev.attempts || 0) + 1,
      correct: (prev.correct || 0) + (isCorrect ? 1 : 0),
      wrong: (prev.wrong || 0) + (isCorrect ? 0 : 1),
      lastCorrect: isCorrect,
      lastSeen: Date.now(),
    };
    writeJSON(STORAGE_KEY, progress);
    updateSidebarBadges();
  }

  function toggleMark(id) {
    const prev = progress[id] || { attempts: 0, correct: 0, wrong: 0, marked: false };
    progress[id] = { ...prev, marked: !prev.marked };
    writeJSON(STORAGE_KEY, progress);
    render();
  }

  function moveQuestion(delta) {
    session.index = Math.min(session.questionIds.length - 1, Math.max(0, session.index + delta));
    saveSessionAndRender();
  }

  function saveSessionAndRender() {
    writeJSON(SESSION_KEY, session);
    renderStudy();
  }

  function startTimer() {
    stopTimer();
    const update = () => {
      if (!session?.deadline) return;
      const remaining = Math.ceil((session.deadline - Date.now()) / 1000);
      const value = document.querySelector("#timerValue");
      const box = document.querySelector("#timerBox");
      if (value) value.textContent = formatTime(remaining);
      if (box) box.classList.toggle("is-low", remaining <= 180);
      if (remaining <= 0) finishSession(true);
    };
    update();
    timerHandle = window.setInterval(update, 1000);
  }

  function stopTimer() {
    if (timerHandle) window.clearInterval(timerHandle);
    timerHandle = null;
  }

  function finishSession(autoSubmitted = false) {
    stopTimer();
    if (!session) return;
    const sessionQuestions = session.questionIds
      .map((id) => questions.find((q) => q.id === id))
      .filter(Boolean);

    const results = sessionQuestions.map((question) => {
      const selected = session.answers[question.id] || [];
      const correct = equalAnswers(selected, question.answers);
      if (session.mode === "exam" || (!session.checked[question.id] && selected.length > 0)) {
        recordAttempt(question, correct);
      }
      return { id: question.id, selected, correct };
    });

    const correctCount = results.filter((r) => r.correct).length;
    const elapsed = Math.max(0, Math.round((Date.now() - session.startedAt) / 1000));
    const score10 = results.length ? ((correctCount / results.length) * 10).toFixed(2) : "0.00";

    lastResult = {
      results,
      optionOrders: session.optionOrders || {},
      correct: correctCount,
      total: results.length,
      score: results.length ? Math.round((correctCount / results.length) * 100) : 0,
      score10,
      elapsed,
      autoSubmitted,
      mode: session.mode,
    };

    history.push({
      correct: correctCount,
      total: results.length,
      score: lastResult.score,
      score10,
      elapsed,
      completedAt: Date.now(),
      modeLabel: modeLabel(session.mode),
    });
    history = history.slice(-50);
    writeJSON(HISTORY_KEY, history);
    session = null;
    localStorage.removeItem(SESSION_KEY);
    setRoute("result");
  }

  // ==================== RESULT VIEW ====================
  function renderResult() {
    if (!lastResult) return setRoute("dashboard");
    const wrongIds = lastResult.results.filter((r) => !r.correct).map((r) => r.id);
    const answered = lastResult.results.filter((r) => r.selected.length > 0).length;

    view.innerHTML = `
      <section>
        <div class="result-hero">
          <div class="score-ring" style="--score:${lastResult.score * 3.6}deg">
            <span><strong>${lastResult.score10}</strong><small>THANG ĐIỂM 10 (${lastResult.score}%)</small></span>
          </div>
          <div class="result-copy">
            <p class="eyebrow" style="color:var(--acid)">${lastResult.autoSubmitted ? "HẾT THỜI GIAN · TỰ ĐỘNG NỘP BÀI" : "HOÀN THÀNH LƯỢT ÔN TẬP"}</p>
            <h1>${lastResult.score >= 85 ? "Nắm kiến thức rất chắc!" : lastResult.score >= 65 ? "Khá ổn, rà lại các câu bị bẫy." : "Cần xem lại Sổ tay cần nhớ & làm lại câu sai."}</h1>
            <p>Bạn trả lời đúng <b>${lastResult.correct}/${lastResult.total}</b> câu (thang 10 đạt <b>${lastResult.score10} điểm</b>) trong thời gian ${formatTime(lastResult.elapsed)}.</p>
            <div class="result-actions">
              <button class="secondary-button" type="button" data-review-wrong ${wrongIds.length ? "" : "disabled"}>
                Làm lại ngay ${wrongIds.length} câu sai / bỏ trống →
              </button>
              <button class="ghost-button" type="button" data-route="notes">✦ Mở Nội dung cần nhớ</button>
              <button class="ghost-button" type="button" data-route="dashboard">Về trang tổng quan</button>
            </div>
          </div>
        </div>

        <div class="stat-grid">
          <article class="stat-card"><small>SỐ CÂU ĐÚNG</small><strong style="color:var(--success)">${lastResult.correct}</strong></article>
          <article class="stat-card"><small>CÂU SAI / CHƯA CHỌN</small><strong style="color:var(--danger)">${lastResult.total - lastResult.correct}</strong></article>
          <article class="stat-card"><small>ĐÃ TRẢ LỜI</small><strong>${answered}/${lastResult.total}</strong></article>
          <article class="stat-card"><small>THỜI GIAN LÀM</small><strong>${formatTime(lastResult.elapsed)}</strong></article>
        </div>

        <div class="section-head">
          <div>
            <p class="eyebrow">ĐỐI CHIẾU CHI TIẾT</p>
            <h2>Xem lại toàn bộ câu hỏi và lời giải (câu sai tự động mở sẵn)</h2>
          </div>
        </div>

        <div class="result-review-list">
          ${lastResult.results.map((res, idx) => {
            const q = questions.find((item) => item.id === res.id);
            if (!q) return "";
            const selectedText = res.selected.length
              ? formatDisplayedAnswers(q, res.selected, lastResult.optionOrders)
              : "Chưa trả lời";
            return `
              <details class="result-review-item" ${!res.correct ? "open" : ""}>
                <summary>
                  <span class="review-index">${idx + 1}</span>
                  <span>
                    <strong>${esc(q.id)} · ${esc(q.question)}</strong>
                    <small>Bạn chọn: ${esc(selectedText)}</small>
                  </span>
                  <span class="review-verdict ${res.correct ? "is-correct" : "is-wrong"}">${res.correct ? "Đúng" : "Sai"}</span>
                </summary>
                <div class="result-review-body">
                  ${renderExplanation(q, res.selected, res.correct, lastResult.optionOrders)}
                </div>
              </details>`;
          }).join("")}
        </div>
      </section>
    `;

    view.querySelector("[data-review-wrong]")?.addEventListener("click", () => {
      const pool = wrongIds.map((id) => questions.find((q) => q.id === id)).filter(Boolean);
      startSession(
        {
          mode: "learn",
          poolType: "wrong",
          partIds: partsCatalog.map((p) => p.partId),
          count: pool.length,
          minutes: 30,
          shuffleQuestions: true,
          shuffleOptions: true,
        },
        pool
      );
    });
    wireRouteButtons(view);
  }

  // ==================== QUESTION BANK ====================
  function renderBank() {
    const search = bankFilters.search.trim().toLocaleLowerCase("vi");
    const filtered = questions.filter((q) => {
      const matchSearch =
        !search ||
        q.id.toLowerCase().includes(search) ||
        q.question.toLocaleLowerCase("vi").includes(search) ||
        q.explanation.toLocaleLowerCase("vi").includes(search) ||
        q.partTitle.toLocaleLowerCase("vi").includes(search) ||
        q.options.some((opt) => opt.text.toLocaleLowerCase("vi").includes(search));
      const matchChapter = bankFilters.chapter === "all" || q.chapter === Number(bankFilters.chapter);
      const matchPart = bankFilters.partId === "all" || q.partId === bankFilters.partId;
      let matchState = true;
      if (bankFilters.state === "unseen") matchState = !isAttempted(q);
      if (bankFilters.state === "wrong") matchState = isCurrentlyWrong(q);
      if (bankFilters.state === "mastered") matchState = isMastered(q);
      if (bankFilters.state === "marked") matchState = isMarked(q);
      if (bankFilters.state === "multi") matchState = q.type === "multiple";
      if (bankFilters.state === "local-edit") matchState = q.hasUserOverride;
      return matchSearch && matchChapter && matchPart && matchState;
    });

    view.innerHTML = `
      <header class="page-head">
        <div>
          <p class="eyebrow">QUESTION BANK · GOOGLE DOC ĐỒNG BỘ MỚI NHẤT</p>
          <h1>Ngân hàng ${questions.length} câu hỏi &amp; lời giải.</h1>
          <p>Tra cứu tức thì theo câu hỏi, đáp án A/B/C/D hoặc từ khóa trong giải thích. Bật "Hiện luôn đáp án &amp; giải thích" để đọc lướt ôn cấp tốc trước giờ thi.</p>
        </div>
        <div class="head-actions">
          <button class="secondary-button" type="button" id="practiceFilteredBtn" ${filtered.length ? "" : "disabled"}>
            Luyện ${filtered.length} câu đang lọc →
          </button>
        </div>
      </header>

      <div class="toolbar">
        <label class="search-box">
          <input id="bankSearch" type="search" placeholder="Tìm từ khóa (VD: Onion, OSPF, SYNScan, airmon-ng, Incremental, CF-Q014)..." value="${esc(bankFilters.search)}" />
        </label>
        <select class="filter-select" id="chapterFilter">
          <option value="all">Tất cả (${questions.length} câu)</option>
          ${activeChapters.map((ch) => {
            const cnt = questions.filter((q) => q.chapter === ch).length;
            const name = ch === 4 ? `Đề cuối kỳ ATM_Final (${cnt})` : `Chương ${ch} (${cnt} câu)`;
            return `<option value="${ch}" ${bankFilters.chapter === String(ch) ? "selected" : ""}>${esc(name)}</option>`;
          }).join("")}
        </select>
        <select class="filter-select" id="partFilter">
          <option value="all">Tất cả ${partsCatalog.length} phần</option>
          ${partsCatalog
            .filter((p) => bankFilters.chapter === "all" || p.chapter === Number(bankFilters.chapter))
            .map((p) => `<option value="${esc(p.partId)}" ${bankFilters.partId === p.partId ? "selected" : ""}>${p.chapter === 4 ? "CK" : `C${p.chapter}`} · ${esc(p.topic)} (${p.count})</option>`)
            .join("")}
        </select>
        <select class="filter-select" id="stateFilter">
          <option value="all">Mọi trạng thái</option>
          <option value="unseen" ${bankFilters.state === "unseen" ? "selected" : ""}>Chưa làm</option>
          <option value="wrong" ${bankFilters.state === "wrong" ? "selected" : ""}>Đang làm sai</option>
          <option value="mastered" ${bankFilters.state === "mastered" ? "selected" : ""}>Đã làm đúng</option>
          <option value="marked" ${bankFilters.state === "marked" ? "selected" : ""}>Đánh dấu ★</option>
          <option value="multi" ${bankFilters.state === "multi" ? "selected" : ""}>Chọn nhiều đáp án</option>
          <option value="local-edit" ${bankFilters.state === "local-edit" ? "selected" : ""}>Có ghi chú riêng</option>
        </select>
      </div>

      <div class="bank-subbar">
        <p class="eyebrow" style="margin:0">HIỂN THỊ ${filtered.length}/${questions.length} CÂU HỎI</p>
        <label class="inline-check">
          <input type="checkbox" id="toggleShowAnswers" ${bankFilters.showAnswers ? "checked" : ""} />
          Hiện luôn đáp án &amp; giải thích ngay trong danh sách
        </label>
      </div>

      <div class="bank-list">
        ${filtered.length ? filtered.map((q) => `
          <article class="bank-card">
            <div class="bank-card-top">
              <span class="bank-id">${esc(q.id)}</span>
              <div class="bank-copy">
                <strong>${esc(q.question)}</strong>
                <small>${q.chapter === 4 ? "Đề tổng hợp cuối kỳ" : `Chương ${q.chapter}`} · ${esc(q.partTitle)}</small>
              </div>
              <div class="bank-card-actions">
                ${questionStateBadges(q)}
                <button class="tool-btn ${isMarked(q) ? "is-marked" : ""}" type="button" data-star-bank="${esc(q.id)}" title="Đánh dấu sao">${isMarked(q) ? "★" : "☆"}</button>
                <button class="ghost-button compact-btn" type="button" data-single-question="${esc(q.id)}">Làm câu này →</button>
              </div>
            </div>
            ${bankFilters.showAnswers ? `
              <div class="bank-inline-detail">
                <div class="bank-options-preview">
                  ${q.options.map((opt, idx) => `
                    <div class="bank-opt ${q.answers.includes(idx) ? "is-ans" : ""}">
                      <b>${esc(opt.label)}.</b> ${esc(opt.text)} ${q.answers.includes(idx) ? " ✓" : ""}
                    </div>`).join("")}
                </div>
                <div class="bank-exp-preview"><b>Giải thích:</b> ${esc(q.explanation)}</div>
              </div>` : ""}
          </article>
        `).join("") : `<div class="empty-state"><strong>Không tìm thấy câu hỏi phù hợp</strong>Hãy thử xóa bộ lọc hoặc tìm với từ khóa ngắn hơn.</div>`}
      </div>
    `;

    view.querySelector("#practiceFilteredBtn")?.addEventListener("click", () => {
      if (!filtered.length) return;
      startSession(
        {
          mode: "learn",
          poolType: "all",
          partIds: partsCatalog.map((p) => p.partId),
          count: filtered.length,
          minutes: Math.max(15, filtered.length),
          shuffleQuestions: true,
          shuffleOptions: true,
        },
        filtered
      );
    });

    view.querySelector("#bankSearch").addEventListener("input", (e) => {
      bankFilters.search = e.target.value;
      renderBank();
      requestAnimationFrame(() => {
        const input = view.querySelector("#bankSearch");
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      });
    });

    view.querySelector("#chapterFilter").addEventListener("change", (e) => {
      bankFilters.chapter = e.target.value;
      bankFilters.partId = "all";
      renderBank();
    });
    view.querySelector("#partFilter").addEventListener("change", (e) => {
      bankFilters.partId = e.target.value;
      renderBank();
    });
    view.querySelector("#stateFilter").addEventListener("change", (e) => {
      bankFilters.state = e.target.value;
      renderBank();
    });
    view.querySelector("#toggleShowAnswers").addEventListener("change", (e) => {
      bankFilters.showAnswers = e.target.checked;
      renderBank();
    });

    view.querySelectorAll("[data-star-bank]").forEach((btn) => {
      btn.addEventListener("click", () => toggleMark(btn.dataset.starBank));
    });
    view.querySelectorAll("[data-single-question]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = questions.find((item) => item.id === btn.dataset.singleQuestion);
        if (q) {
          startSession(
            {
              mode: "learn",
              poolType: "all",
              partIds: [q.partId],
              count: 1,
              minutes: 10,
              shuffleQuestions: false,
              shuffleOptions: false,
            },
            [q]
          );
        }
      });
    });
  }

  // ==================== PROGRESS & WRONG/STARRED DRILLS ====================
  function renderProgress() {
    const attempted = questions.filter(isAttempted);
    const mastered = questions.filter(isMastered);
    const wrongPool = questions.filter(isCurrentlyWrong);
    const markedPool = questions.filter(isMarked);

    view.innerHTML = `
      <header class="page-head">
        <div>
          <p class="eyebrow">SMART REVIEW &amp; ANALYTICS</p>
          <h1>Tập trung cày câu sai &amp; câu đánh dấu.</h1>
          <p>Mọi câu bạn làm sai lần gần nhất sẽ nằm trong danh sách "Đang sai" cho đến khi bạn làm đúng lại.</p>
        </div>
        <div class="head-actions">
          <button class="primary-button" type="button" id="drillWrongBtn" ${wrongPool.length ? "" : "disabled"}>
            Cày lại ${wrongPool.length} câu đang sai <span>→</span>
          </button>
          <button class="secondary-button" type="button" id="drillMarkedBtn" ${markedPool.length ? "" : "disabled"}>
            Ôn ${markedPool.length} câu đánh dấu ★
          </button>
          <button class="ghost-button" type="button" id="resetProgressBtn">Đặt lại tiến độ</button>
        </div>
      </header>

      <div class="stat-grid">
        <article class="stat-card"><small>ĐÃ HỌC QUA</small><strong>${attempted.length}/${questions.length}</strong></article>
        <article class="stat-card"><small>ĐÃ LÀM ĐÚNG</small><strong style="color:var(--success)">${mastered.length}</strong></article>
        <article class="stat-card"><small>ĐANG SAI CẦN CÀY</small><strong style="color:var(--danger)">${wrongPool.length}</strong></article>
        <article class="stat-card"><small>CÂU ĐÁNH DẤU ★</small><strong style="color:var(--amber)">${markedPool.length}</strong></article>
      </div>

      <div class="progress-layout">
        <section class="panel">
          <h3>Tiến độ chi tiết theo tất cả ${partsCatalog.length} Phần</h3>
          ${partsCatalog.map((part) => {
            const pQs = questions.filter((q) => q.partId === part.partId);
            const pRight = pQs.filter(isMastered).length;
            const pWrong = pQs.filter(isCurrentlyWrong).length;
            const pct = pQs.length ? Math.round((pRight / pQs.length) * 100) : 0;
            const prefix = part.chapter === 4 ? "CK" : `C${part.chapter}`;
            return `
              <div class="part-progress-row">
                <div class="part-progress-head">
                  <strong>${prefix} · ${esc(part.title)}</strong>
                  <em>Đúng ${pRight}/${part.count}${pWrong ? ` · Sai ${pWrong}` : ""} (${pct}%)</em>
                </div>
                <div class="progress-track">
                  <i style="width:${pct}%;background:${getChapterInfo(part.chapter).color}"></i>
                </div>
              </div>`;
          }).join("")}

          ${history.length ? `
            <h3 style="margin-top:24px">Lịch sử làm đề gần đây</h3>
            <div class="mini-list">
              ${[...history].reverse().slice(0, 8).map((item) => `
                <div class="mini-item" style="cursor:default">
                  <span><b>${esc(item.modeLabel)}</b> · ${new Date(item.completedAt).toLocaleString("vi-VN")}</span>
                  <span class="badge verified">${item.correct}/${item.total} (${item.score10 || ((item.score / 10).toFixed(1))}đ)</span>
                </div>`).join("")}
            </div>` : ""}
        </section>

        <section class="panel">
          <h3>Danh sách câu đang sai (${wrongPool.length}) &amp; đánh dấu ★ (${markedPool.length})</h3>
          <div class="mini-list">
            ${wrongPool.map((q) => `
              <button class="mini-item" type="button" data-open-single="${esc(q.id)}">
                <span><b>${esc(q.id)}</b> · ${esc(q.question)}</span>
                <span class="badge wrong-badge">SAI</span>
              </button>`).join("")}
            ${markedPool.filter((q) => !isCurrentlyWrong(q)).map((q) => `
              <button class="mini-item" type="button" data-open-single="${esc(q.id)}">
                <span><b>${esc(q.id)}</b> · ${esc(q.question)}</span>
                <span class="badge starred-badge">★</span>
              </button>`).join("")}
            ${!wrongPool.length && !markedPool.length ? `<div class="empty-state"><strong>Chưa có câu sai hoặc đánh dấu</strong>Hãy làm một lượt đề hoặc gắn ★ vào câu bạn muốn ôn kỹ.</div>` : ""}
          </div>
        </section>
      </div>
    `;

    view.querySelector("#drillWrongBtn")?.addEventListener("click", () => {
      startSession(
        {
          mode: "learn",
          poolType: "wrong",
          partIds: partsCatalog.map((p) => p.partId),
          count: wrongPool.length,
          minutes: 30,
          shuffleQuestions: true,
          shuffleOptions: true,
        },
        wrongPool
      );
    });

    view.querySelector("#drillMarkedBtn")?.addEventListener("click", () => {
      startSession(
        {
          mode: "learn",
          poolType: "marked",
          partIds: partsCatalog.map((p) => p.partId),
          count: markedPool.length,
          minutes: 30,
          shuffleQuestions: true,
          shuffleOptions: true,
        },
        markedPool
      );
    });

    view.querySelector("#resetProgressBtn")?.addEventListener("click", () => {
      if (!window.confirm("Xóa toàn bộ lịch sử đúng/sai để học lại từ đầu? (Ghi chú riêng của bạn vẫn được giữ nguyên)")) return;
      progress = {};
      history = [];
      writeJSON(STORAGE_KEY, progress);
      writeJSON(HISTORY_KEY, history);
      updateSidebarBadges();
      renderProgress();
    });

    view.querySelectorAll("[data-open-single]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = questions.find((item) => item.id === btn.dataset.openSingle);
        if (q) {
          startSession(
            {
              mode: "learn",
              poolType: "all",
              partIds: [q.partId],
              count: 1,
              minutes: 10,
              shuffleQuestions: false,
              shuffleOptions: true,
            },
            [q]
          );
        }
      });
    });
  }

  // ==================== LOCAL EDITOR & EXPORT ====================
  function openAnswerEditor(question) {
    editorQuestionId = question.id;
    answerEditorMessage.textContent = "";
    document.querySelector("#answerEditorQuestionId").textContent = `${question.id} · ${question.partTitle}`;
    document.querySelector("#answerEditorQuestionText").textContent = question.question;
    answerEditorOptions.innerHTML = question.options
      .map(
        (option, index) => `
      <label class="answer-editor-option">
        <input type="checkbox" name="answers" value="${index}" ${question.answers.includes(index) ? "checked" : ""} />
        <span><b>${esc(option.label)}</b>${esc(option.text)}</span>
      </label>
    `
      )
      .join("");
    answerEditorNote.value = question.userNote || "";
    document.querySelector("#resetAnswerOverride").disabled = !question.hasUserOverride;
    answerEditorDialog.showModal();
  }

  function saveQuestionOverride(question, answers, note) {
    const cleanNote = note.trim();
    if (equalAnswers(answers, question.sourceAnswers) && !cleanNote) {
      delete questionOverrides[question.id];
    } else {
      questionOverrides[question.id] = {
        answers: [...answers].sort((a, b) => a - b),
        note: cleanNote,
        updatedAt: Date.now(),
      };
    }
    writeJSON(OVERRIDE_KEY, questionOverrides);
    applyQuestionOverride(question);
    if (session?.checked?.[question.id]) delete session.checked[question.id];
    if (session) writeJSON(SESSION_KEY, session);
  }

  function resetQuestionOverride(question) {
    delete questionOverrides[question.id];
    writeJSON(OVERRIDE_KEY, questionOverrides);
    applyQuestionOverride(question);
    if (session?.checked?.[question.id]) delete session.checked[question.id];
    if (session) writeJSON(SESSION_KEY, session);
  }

  function modeLabel(mode) {
    return ({ learn: "HỌC TỪNG CÂU", timed: "LUYỆN BẤM GIỜ", exam: "THI THỬ" })[mode] || "ÔN TẬP";
  }

  function wireRouteButtons(root = document) {
    root.querySelectorAll("[data-route]").forEach((btn) => {
      btn.addEventListener("click", () => setRoute(btn.dataset.route));
    });
  }

  function exportProgress() {
    const payload = {
      exportedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      progress,
      history,
      questionOverrides,
      customChapterNotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `netshield-atm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // ==================== GLOBAL EVENTS & SHORTCUTS ====================
  renderDynamicChrome();
  wireRouteButtons(document);
  document.querySelector("#quickSetupTop").addEventListener("click", () => openSetup());
  document.querySelector("#exportButton").addEventListener("click", exportProgress);

  document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeDialog)?.close();
    });
  });

  setupTakeAll.addEventListener("change", () => {
    setupCountInput.disabled = setupTakeAll.checked;
    updateSetupPoolPreview();
  });

  setupForm.addEventListener("change", (e) => {
    if (e.target.name === "poolType" || e.target.name === "partIds") {
      updateSetupPoolPreview();
    }
    if (e.target.name === "mode" && e.target.value === "exam") {
      setupForm.elements.shuffleQuestions.checked = true;
      setupForm.elements.shuffleOptions.checked = true;
    }
  });

  setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(setupForm);
    const partIds = data.getAll("partIds");
    if (!partIds.length) {
      setupMessage.textContent = "Hãy chọn ít nhất một Phần/Chương để bắt đầu.";
      return;
    }
    const pool = getFilteredSetupPool();
    const count = setupTakeAll.checked ? pool.length : Math.max(1, Number(setupCountInput.value) || 30);

    startSession({
      mode: data.get("mode"),
      poolType: data.get("poolType") || "all",
      partIds,
      count,
      minutes: Math.max(1, Number(setupMinutesInput.value) || 35),
      shuffleQuestions: data.get("shuffleQuestions") === "on",
      shuffleOptions: data.get("shuffleOptions") === "on",
    });
  });

  answerEditorForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const question = questions.find((item) => item.id === editorQuestionId);
    if (!question) return;
    const data = new FormData(answerEditorForm);
    const answers = data.getAll("answers").map(Number);
    if (!answers.length) {
      answerEditorMessage.textContent = "Hãy chọn ít nhất một đáp án đúng.";
      return;
    }
    saveQuestionOverride(question, answers, data.get("note") || "");
    answerEditorDialog.close();
    render();
  });

  document.querySelector("#resetAnswerOverride").addEventListener("click", () => {
    const question = questions.find((item) => item.id === editorQuestionId);
    if (!question) return;
    resetQuestionOverride(question);
    answerEditorDialog.close();
    render();
  });

  window.addEventListener("keydown", (e) => {
    if (route !== "study" || !session) return;
    if (setupDialog.open || answerEditorDialog.open || quickNotesDialog.open) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    const question = currentQuestion();
    if (!question) return;
    const order = getOptionOrder(question);

    const key = e.key.toLowerCase();
    const numIdx = ["1", "2", "3", "4", "5", "6"].indexOf(key);
    const charIdx = ["a", "b", "c", "d", "e", "f"].indexOf(key);
    const pos = numIdx >= 0 ? numIdx : charIdx;

    if (pos >= 0 && pos < order.length) {
      e.preventDefault();
      selectOption(question, order[pos]);
      return;
    }
    if (key === "s" || key === "m") {
      e.preventDefault();
      toggleMark(question.id);
      return;
    }
    if (e.key === "ArrowLeft" && session.index > 0) {
      e.preventDefault();
      moveQuestion(-1);
      return;
    }
    if (e.key === "ArrowRight" && session.index < session.questionIds.length - 1) {
      e.preventDefault();
      moveQuestion(1);
      return;
    }
    if (e.key === "Enter") {
      const isExam = session.mode === "exam";
      const checked = Boolean(session.checked[question.id]);
      const selected = session.answers[question.id] || [];
      if (!isExam && !checked && selected.length > 0) {
        e.preventDefault();
        checkCurrentAnswer();
      } else if (isExam || checked) {
        e.preventDefault();
        if (session.index === session.questionIds.length - 1) finishSession();
        else moveQuestion(1);
      }
    }
  });

  updateSidebarBadges();
  if (session) {
    if (session.deadline && session.deadline <= Date.now()) finishSession(true);
    else setRoute("study");
  } else {
    renderDashboard();
  }
})();
