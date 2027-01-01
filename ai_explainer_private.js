/* PYQZero & NCERTZero — Private Personal AI Explainer (NOT for public release)
 * Minimal, monochrome, zero-emoji editorial UI.
 * Shares API key & model config across PYQZero and NCERTZero (BioScope, ChemScope, PhyScope).
 * Updated for Gemini 3.5 / 3.6 API (removed deprecated temperature parameter & retired 2.5-flash default).
 */
(function () {
  'use strict';

  const CFG_KEY = 'pyqzero_private_ai_cfg_v1';
  const DEPRECATED_GEMINI = new Set(['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash']);
  const DEFAULT_GEMINI_MODEL = 'gemini-3.1-flash-lite';

  const MODELS = {
    gemini: [
      { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Reliable)' }
    ],
    openai: [
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini' },
      { id: 'gpt-4.1', label: 'GPT-4.1' },
      { id: 'o3-mini', label: 'o3-mini' }
    ]
  };

  function loadCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      const provider = raw.provider === 'openai' ? 'openai' : 'gemini';
      let model = raw.model || (provider === 'gemini' ? DEFAULT_GEMINI_MODEL : 'gpt-4o-mini');
      let customModel = (raw.customModel || '').trim();
      // Always keep Gemini locked on the single reliable model (auto-migrates old/503-prone saved choices)
      if (provider === 'gemini' && model !== DEFAULT_GEMINI_MODEL) {
        model = DEFAULT_GEMINI_MODEL;
      }
      // Guard against accidental non-model words like "Pro" saved in customModel
      if (customModel && /^[a-zA-Z]{1,6}$/.test(customModel)) {
        customModel = '';
      }
      return {
        provider,
        model,
        customModel,
        apiKey: raw.apiKey || '',
        baseUrl: raw.baseUrl || 'https://api.openai.com/v1/chat/completions'
      };
    } catch (_) {
      return {
        provider: 'gemini',
        model: DEFAULT_GEMINI_MODEL,
        customModel: '',
        apiKey: '',
        baseUrl: 'https://api.openai.com/v1/chat/completions'
      };
    }
  }

  function saveCfg(c) {
    localStorage.setItem(CFG_KEY, JSON.stringify(c));
  }

  function activeModelId(c) {
    return (c.customModel || '').trim() || c.model;
  }

  function isNcertPage() {
    return /\/ncert\//i.test(location.pathname) || /bioscope|chemscope|physcope/i.test(document.title || '');
  }

  function getCurrentContext() {
    // 1. PYQZero active question
    try {
      if (typeof getActiveDeck === 'function' && typeof state !== 'undefined') {
        const deck = getActiveDeck();
        if (Array.isArray(deck) && deck.length && deck[state.currentIndex]) {
          const q = deck[state.currentIndex];
          const labels = ['A', 'B', 'C', 'D'];
          const optsText = Array.isArray(q.opts)
            ? q.opts.map((o, i) => `(${labels[i]}) ${o}`).join('\n')
            : '';
          const ansText = q.type === 'mcq' && Array.isArray(q.opts)
            ? `Option ${labels[q.ans]}: ${q.opts[q.ans] || ''}`
            : String(q.ans ?? '');
          return {
            id: q.id,
            label: `${q.subject} • ${q.chapter} (${q.tag || q.exam})`,
            text: [
              `Exam: ${q.exam} | Subject: ${q.subject} | Class: ${q.cls} | Chapter: ${q.chapter} | Source: ${q.tag || q.year || ''}`,
              `Question: ${q.q || ''}`,
              optsText ? `Options:\n${optsText}` : '',
              `Verified Answer: ${ansText}`,
              q.sol ? `Existing Solution: ${q.sol}` : ''
            ].filter(Boolean).join('\n\n')
          };
        }
      }
    } catch (_) {}

    // 2. NCERTZero (BioScope / ChemScope / PhyScope) active page context
    const pageTitle = document.title || 'NCERTZero';
    const heading = document.querySelector('h1, h2')?.textContent?.trim() || '';
    const mainEl = document.querySelector('main') || document.body;
    const snippet = (mainEl?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1200);
    return {
      id: `${location.pathname}::${heading}`,
      label: heading ? `${pageTitle.split('—')[0].trim()} • ${heading}` : pageTitle,
      text: `App Page: ${pageTitle}\nCurrent Section: ${heading || 'Home'}\nVisible Content Snippet:\n${snippet}`
    };
  }

  const SYSTEM_PROMPT = [
    'You are a concise, precise JEE/NEET academic tutor.',
    'Explain clearly with logical step-by-step derivations, NCERT terminology (for Biology/Chemistry), and dimensional/unit checks (for Physics/Chemistry).',
    'Format all math equations, symbols, and chemical formulas in LaTeX using $...$ for inline and $$...$$ for display math.',
    'Keep formatting minimal and clean: short paragraphs, numbered steps, or **bold** key terms. Do NOT use emojis.',
    'If the verified answer differs from a naive assumption, check the math carefully and be transparent.'
  ].join(' ');

  let cfg = loadCfg();
  saveCfg(cfg); // persist auto-migration cleanly
  let chatHistory = [];
  let lastCtxId = null;
  let isBusy = false;
  let settingsOpen = false;
  let initialized = false;

  const ICON = {
    ai: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8L19 17z"/></svg>`,
    settings: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    send: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`,
    copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`
  };

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function toCleanCopyText(raw) {
    let s = String(raw || '');
    // Strip markdown headings & bold/italic markers
    s = s.replace(/^#{1,6}\s*/gm, '');
    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '$1');
    s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
    s = s.replace(/^\s*[-*]\s+/gm, '• ');
    // Remove display/inline math delimiters after converting common LaTeX
    s = s.replace(/\\text\{([^}]*)\}/g, '$1');
    s = s.replace(/\\mathbf\{([^}]*)\}/g, '$1');
    s = s.replace(/\\mathrm\{([^}]*)\}/g, '$1');
    s = s.replace(/\\vec\{([^}]*)\}/g, '$1');
    // Convert simple fractions \frac{a}{b} -> (a)/(b) (2 passes for nested)
    for (let i = 0; i < 2; i++) {
      s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    }
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
    const map = [
      ['\\implies', '⇒'], ['\\Rightarrow', '⇒'], ['\\rightarrow', '→'], ['\\to', '→'],
      ['\\equiv', '≡'], ['\\approx', '≈'], ['\\neq', '≠'], ['\\leq', '≤'], ['\\geq', '≥'],
      ['\\times', '×'], ['\\cdot', '·'], ['\\pm', '±'], ['\\mp', '∓'], ['\\infty', '∞'],
      ['\\propto', '∝'], ['\\degree', '°'], ['\\circ', '°'],
      ['\\langle', '⟨'], ['\\rangle', '⟩'],
      ['\\alpha', 'α'], ['\\beta', 'β'], ['\\gamma', 'γ'], ['\\delta', 'δ'], ['\\Delta', 'Δ'],
      ['\\theta', 'θ'], ['\\lambda', 'λ'], ['\\mu', 'μ'], ['\\nu', 'ν'], ['\\pi', 'π'],
      ['\\sigma', 'σ'], ['\\omega', 'ω'], ['\\Omega', 'Ω'], ['\\phi', 'φ'], ['\\rho', 'ρ'],
      ['\\epsilon', 'ε'], ['\\eta', 'η'], ['\\tau', 'τ'],
      ['\\left', ''], ['\\right', ''], ['\\,', ' '], ['\\;', ' '], ['\\quad', '  '],
      ['\\{', '{'], ['\\}', '}']
    ];
    for (const [k, v] of map) s = s.split(k).join(v);
    s = s.replace(/\$\$/g, '').replace(/\$/g, '');
    s = s.replace(/_\{([^{}]*)\}/g, '$1').replace(/\^\{([^{}]*)\}/g, '^$1');
    // Collapse excess blank lines
    s = s.replace(/\n{3,}/g, '\n\n').trim();
    return s;
  }

  function safeRenderMath(rawText) {
    if (typeof formatMathText === 'function') {
      return formatMathText(String(rawText || ''));
    }
    // Lightweight markdown fallback for NCERTZero pages without formatMathText
    let s = escHtml(rawText);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/^#{1,6}\s*(.+)$/gm, '<div class="pz-ai-h">$1</div>');
    s = s.replace(/\n/g, '<br>');
    return s;
  }

  function applyKatex(el) {
    if (!el || typeof renderMathInElement !== 'function') return;
    try {
      renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });
    } catch (_) {}
  }

  function detectDark() {
    const cl = document.documentElement.classList;
    if (cl.contains('dark')) return true;
    const bg = getComputedStyle(document.body).backgroundColor || '';
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) {
      const lum = 0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3];
      return lum < 120;
    }
    return false;
  }

  function applyThemeVars() {
    const dr = document.getElementById('pzAiDrawer');
    if (!dr) return;
    const dark = detectDark();
    dr.dataset.theme = dark ? 'dark' : 'light';
  }

  function ensureUI() {
    if (initialized) return;
    initialized = true;

    const style = document.createElement('style');
    style.textContent = `
      #pzAiOverlay {
        position: fixed; inset: 0; z-index: 9998;
        background: rgba(0,0,0,0.32); backdrop-filter: blur(2px);
      }
      #pzAiOverlay.hidden { display: none; }
      #pzAiDrawer {
        --ai-bg: #ffffff; --ai-sub: #f4f4f5; --ai-text: #18181b;
        --ai-muted: #71717a; --ai-border: #e4e4e7; --ai-inv-bg: #18181b; --ai-inv-text: #ffffff;
        position: fixed; top: 0; right: 0; bottom: 0; z-index: 9999;
        width: 100%; max-width: 430px; height: 100%; height: 100dvh; max-height: 100dvh;
        overflow: hidden; display: flex; flex-direction: column;
        background: var(--ai-bg); color: var(--ai-text);
        border-left: 1px solid var(--ai-border);
        box-shadow: -10px 0 36px rgba(0,0,0,0.16);
        font-family: Inter, system-ui, -apple-system, sans-serif;
        transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #pzAiDrawer[data-theme="dark"] {
        --ai-bg: #0f172a; --ai-sub: #1e293b; --ai-text: #f1f5f9;
        --ai-muted: #94a3b8; --ai-border: #334155; --ai-inv-bg: #f1f5f9; --ai-inv-text: #0f172a;
      }
      #pzAiDrawer.pz-closed { transform: translateX(100%); pointer-events: none; }
      .pz-ai-hdr {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 12px 16px; border-bottom: 1px solid var(--ai-border); flex-shrink: 0;
      }
      .pz-ai-iconbtn {
        background: transparent; border: none; color: var(--ai-muted);
        padding: 7px; border-radius: 8px; cursor: pointer; display: inline-flex;
      }
      .pz-ai-iconbtn:hover { background: var(--ai-sub); color: var(--ai-text); }
      .pz-ai-panel {
        padding: 14px 16px; border-bottom: 1px solid var(--ai-border);
        background: var(--ai-sub); font-size: 12px; display: flex; flex-direction: column; gap: 10px;
        flex-shrink: 0; max-height: 55dvh; overflow-y: auto; -webkit-overflow-scrolling: touch;
      }
      .pz-ai-panel.hidden { display: none; }
      .pz-ai-input, .pz-ai-select {
        width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 8px;
        border: 1px solid var(--ai-border); background: var(--ai-bg); color: var(--ai-text);
        font-size: 12px; font-family: ui-monospace, SFMono-Regular, monospace; outline: none;
      }
      .pz-ai-prov-row {
        display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 3px;
        border-radius: 8px; background: var(--ai-bg); border: 1px solid var(--ai-border);
      }
      .pz-ai-prov-btn {
        padding: 6px; border-radius: 6px; border: none; font-size: 11.5px; font-weight: 600;
        background: transparent; color: var(--ai-muted); cursor: pointer;
      }
      .pz-ai-prov-btn.active { background: var(--ai-inv-bg); color: var(--ai-inv-text); }
      .pz-ai-btn-primary {
        flex: 1; padding: 8px 12px; border-radius: 8px; border: none;
        background: var(--ai-inv-bg); color: var(--ai-inv-text);
        font-size: 12px; font-weight: 600; cursor: pointer;
      }
      .pz-ai-btn-ghost {
        padding: 8px 12px; border-radius: 8px; border: 1px solid var(--ai-border);
        background: transparent; color: var(--ai-muted); font-size: 12px; font-weight: 500; cursor: pointer;
      }
      .pz-ai-ctx {
        padding: 8px 16px; border-bottom: 1px solid var(--ai-border);
        font-size: 11px; color: var(--ai-muted); display: flex; justify-content: space-between; gap: 8px;
        flex-shrink: 0;
      }
      .pz-ai-feed {
        flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
        -webkit-overflow-scrolling: touch; overscroll-behavior: contain; touch-action: pan-y;
        padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;
        scrollbar-width: thin; scrollbar-color: rgba(113,113,122,0.45) transparent;
      }
      .pz-ai-feed::-webkit-scrollbar { width: 5px; }
      .pz-ai-feed::-webkit-scrollbar-thumb { background: rgba(113,113,122,0.45); border-radius: 999px; }
      .pz-ai-msg-user {
        flex-shrink: 0; align-self: flex-end; max-width: 88%; padding: 9px 13px; border-radius: 12px;
        background: var(--ai-inv-bg); color: var(--ai-inv-text); font-size: 12.5px; line-height: 1.5;
        word-wrap: break-word; overflow-wrap: anywhere;
      }
      .pz-ai-msg-ai {
        flex-shrink: 0; width: 100%; box-sizing: border-box;
        padding: 12px 14px; border-radius: 12px; background: var(--ai-sub);
        font-size: 13px; line-height: 1.6;
      }
      .pz-ai-msg-ai .math-scroll {
        overflow-x: auto; max-width: 100%; -webkit-overflow-scrolling: touch;
      }
      .pz-ai-msg-err {
        flex-shrink: 0; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(225,29,72,0.45);
        background: rgba(225,29,72,0.08); color: #be123c; font-size: 12px; line-height: 1.5;
        word-wrap: break-word; overflow-wrap: anywhere;
      }
      #pzAiDrawer[data-theme="dark"] .pz-ai-msg-err { color: #fda4af; }
      .pz-ai-chips {
        padding: 8px 16px 4px; border-top: 1px solid var(--ai-border);
        display: flex; gap: 6px; overflow-x: auto; flex-shrink: 0;
      }
      .pz-ai-chip {
        padding: 5px 10px; border-radius: 7px; border: 1px solid var(--ai-border);
        background: var(--ai-sub); color: var(--ai-text); font-size: 11px; font-weight: 500;
        cursor: pointer; white-space: nowrap; flex-shrink: 0;
      }
      .pz-ai-form {
        padding: 6px 16px 14px; display: flex; align-items: flex-end; gap: 8px; flex-shrink: 0;
      }
      .pz-ai-textarea {
        flex: 1; resize: none; max-height: 96px; padding: 9px 12px; border-radius: 10px;
        border: 1px solid var(--ai-border); background: var(--ai-sub); color: var(--ai-text);
        font-size: 12.5px; line-height: 1.45; outline: none; font-family: inherit;
      }
      .pz-ai-send {
        width: 36px; height: 36px; border-radius: 10px; border: none; flex-shrink: 0;
        background: var(--ai-inv-bg); color: var(--ai-inv-text);
        display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
      }
      .pz-ai-send:disabled { opacity: 0.4; cursor: default; }
      #pzAiFab {
        position: fixed; right: 16px; bottom: 76px; z-index: 9990;
        display: inline-flex; align-items: center; gap: 6px;
        padding: 9px 13px; border-radius: 999px;
        background: #18181b; color: #ffffff; border: 1px solid rgba(255,255,255,0.16);
        box-shadow: 0 6px 20px rgba(0,0,0,0.22);
        font-size: 12px; font-weight: 600; cursor: pointer;
        font-family: Inter, system-ui, -apple-system, sans-serif;
      }
      #pzAiFab:hover { opacity: 0.92; }
      .pz-ai-h { font-weight: 700; margin: 6px 0 3px; font-size: 13px; }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div id="pzAiOverlay" class="hidden"></div>
      <aside id="pzAiDrawer" class="pz-closed" aria-label="AI Explainer">
        <header class="pz-ai-hdr">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span style="width:28px;height:28px;border-radius:8px;background:var(--ai-sub);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${ICON.ai}</span>
            <div style="min-width:0;">
              <div style="font-size:13.5px;font-weight:700;line-height:1.1;">AI Explainer</div>
              <div id="pzAiModelBadge" style="font-size:10px;font-family:monospace;color:var(--ai-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:2px;flex-shrink:0;">
            <button id="pzAiClearBtn" type="button" title="Clear chat" class="pz-ai-iconbtn">${ICON.trash}</button>
            <button id="pzAiSettingsBtn" type="button" title="API Key & Model" class="pz-ai-iconbtn">${ICON.settings}</button>
            <button id="pzAiCloseBtn" type="button" title="Close" class="pz-ai-iconbtn">${ICON.close}</button>
          </div>
        </header>

        <div id="pzAiSettingsPanel" class="pz-ai-panel hidden">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:12px;">Model &amp; API Configuration</strong>
            <span style="font-size:10px;color:var(--ai-muted);">Shared locally</span>
          </div>
          <div class="pz-ai-prov-row">
            <button type="button" data-ai-provider="gemini" class="pz-ai-prov-btn">Google Gemini</button>
            <button type="button" data-ai-provider="openai" class="pz-ai-prov-btn">OpenAI / Custom</button>
          </div>
          <div>
            <div style="font-size:10.5px;color:var(--ai-muted);margin-bottom:4px;">Model</div>
            <select id="pzAiModelSelect" class="pz-ai-select"></select>
          </div>
          <div>
            <div style="font-size:10.5px;color:var(--ai-muted);margin-bottom:4px;">Custom Model ID (optional override)</div>
            <input id="pzAiCustomModel" type="text" placeholder="Leave blank to use dropdown above" class="pz-ai-input" />
          </div>
          <div id="pzAiBaseUrlWrap" style="display:none;">
            <div style="font-size:10.5px;color:var(--ai-muted);margin-bottom:4px;">Endpoint URL</div>
            <input id="pzAiBaseUrl" type="text" placeholder="https://api.openai.com/v1/chat/completions" class="pz-ai-input" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
              <span style="font-size:10.5px;color:var(--ai-muted);">API Key</span>
              <button id="pzAiToggleKeyVis" type="button" style="border:none;background:none;font-size:10px;font-weight:600;color:var(--ai-muted);cursor:pointer;">Show</button>
            </div>
            <input id="pzAiApiKey" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your API key" class="pz-ai-input" />
          </div>
          <div style="display:flex;gap:8px;padding-top:2px;">
            <button id="pzAiSaveCfgBtn" type="button" class="pz-ai-btn-primary">Save Settings</button>
            <button id="pzAiResetKeyBtn" type="button" class="pz-ai-btn-ghost">Clear Key</button>
          </div>
          <div id="pzAiCfgStatus" style="display:none;font-size:11px;font-weight:600;color:#10b981;"></div>
        </div>

        <div class="pz-ai-ctx">
          <span id="pzAiContextLabel" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Ready</span>
          <span style="font-family:monospace;font-size:10px;opacity:0.75;flex-shrink:0;">Private</span>
        </div>

        <div id="pzAiMessages" class="pz-ai-feed"></div>

        <div class="pz-ai-chips">
          <button type="button" data-ai-prompt="Explain this clearly step by step." class="pz-ai-chip">Step-by-step</button>
          <button type="button" data-ai-prompt="Give the fastest exam-hall shortcut or memory trick for this." class="pz-ai-chip">Shortcut</button>
          <button type="button" data-ai-prompt="Summarize the core NCERT concept and formula in 3 concise bullet points." class="pz-ai-chip">Core concept</button>
          <button type="button" data-ai-prompt="Briefly explain why the other options or common misconceptions are wrong." class="pz-ai-chip">Eliminate options</button>
        </div>

        <form id="pzAiForm" class="pz-ai-form">
          <textarea id="pzAiInput" rows="1" placeholder="Ask a follow-up doubt..." class="pz-ai-textarea"></textarea>
          <button id="pzAiSendBtn" type="submit" title="Send" class="pz-ai-send">${ICON.send}</button>
        </form>
      </aside>
    `;
    document.body.appendChild(wrap);

    document.getElementById('pzAiOverlay').addEventListener('click', closeDrawer);
    document.getElementById('pzAiCloseBtn').addEventListener('click', closeDrawer);
    document.getElementById('pzAiSettingsBtn').addEventListener('click', () => {
      settingsOpen = !settingsOpen;
      document.getElementById('pzAiSettingsPanel').classList.toggle('hidden', !settingsOpen);
    });
    document.getElementById('pzAiClearBtn').addEventListener('click', () => {
      chatHistory = [];
      renderMessages();
    });

    wrap.querySelectorAll('.pz-ai-prov-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        cfg.provider = btn.dataset.aiProvider;
        cfg.model = MODELS[cfg.provider][0].id;
        syncSettingsUI();
      });
    });

    document.getElementById('pzAiModelSelect').addEventListener('change', (e) => {
      cfg.model = e.target.value;
    });

    document.getElementById('pzAiToggleKeyVis').addEventListener('click', (e) => {
      const inp = document.getElementById('pzAiApiKey');
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      e.target.textContent = isPwd ? 'Hide' : 'Show';
    });

    document.getElementById('pzAiSaveCfgBtn').addEventListener('click', () => {
      cfg.model = document.getElementById('pzAiModelSelect').value;
      cfg.customModel = document.getElementById('pzAiCustomModel').value.trim();
      cfg.apiKey = document.getElementById('pzAiApiKey').value.trim();
      cfg.baseUrl = document.getElementById('pzAiBaseUrl').value.trim() || 'https://api.openai.com/v1/chat/completions';
      saveCfg(cfg);
      syncSettingsUI();
      const st = document.getElementById('pzAiCfgStatus');
      st.textContent = `Saved • Active: ${activeModelId(cfg)}`;
      st.style.display = 'block';
      setTimeout(() => { st.style.display = 'none'; }, 2400);
    });

    document.getElementById('pzAiResetKeyBtn').addEventListener('click', () => {
      cfg.apiKey = '';
      document.getElementById('pzAiApiKey').value = '';
      saveCfg(cfg);
      const st = document.getElementById('pzAiCfgStatus');
      st.textContent = 'API key cleared.';
      st.style.display = 'block';
      setTimeout(() => { st.style.display = 'none'; }, 2000);
    });

    wrap.querySelectorAll('.pz-ai-chip').forEach(btn => {
      btn.addEventListener('click', () => sendPrompt(btn.dataset.aiPrompt));
    });

    const inputEl = document.getElementById('pzAiInput');
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendPrompt(inputEl.value);
      }
    });
    document.getElementById('pzAiForm').addEventListener('submit', (e) => {
      e.preventDefault();
      sendPrompt(inputEl.value);
    });

    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openDrawer();
      } else if (e.key === 'Escape') {
        const d = document.getElementById('pzAiDrawer');
        if (d && !d.classList.contains('pz-closed')) closeDrawer();
      }
    });

    applyThemeVars();
    syncSettingsUI();
    renderMessages();
  }

  function syncSettingsUI() {
    const badge = document.getElementById('pzAiModelBadge');
    if (badge) badge.textContent = `${cfg.provider === 'gemini' ? 'Gemini' : 'OpenAI'} · ${activeModelId(cfg)}`;
    document.querySelectorAll('.pz-ai-prov-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.aiProvider === cfg.provider);
    });
    const sel = document.getElementById('pzAiModelSelect');
    if (sel) sel.innerHTML = MODELS[cfg.provider].map(m => `<option value="${m.id}" ${m.id === cfg.model ? 'selected' : ''}>${m.label}</option>`).join('');
    const cm = document.getElementById('pzAiCustomModel');
    if (cm) cm.value = cfg.customModel || '';
    const ak = document.getElementById('pzAiApiKey');
    if (ak) ak.value = cfg.apiKey || '';
    const bu = document.getElementById('pzAiBaseUrl');
    if (bu) bu.value = cfg.baseUrl || 'https://api.openai.com/v1/chat/completions';
    const bw = document.getElementById('pzAiBaseUrlWrap');
    if (bw) bw.style.display = cfg.provider === 'openai' ? 'block' : 'none';
  }

  function renderMessages() {
    const box = document.getElementById('pzAiMessages');
    if (!box) return;
    if (!chatHistory.length) {
      box.innerHTML = `<div class="pz-ai-msg-ai" style="color:var(--ai-muted);font-size:12px;">${cfg.apiKey ? 'Pick a quick action below or type your doubt.' : 'Open the gear icon above, enter your API key, and tap Save Settings.'}</div>`;
      return;
    }

    box.innerHTML = chatHistory.map((m, idx) => {
      if (m.role === 'user') return `<div class="pz-ai-msg-user">${escHtml(m.text)}</div>`;
      if (m.role === 'error') return `<div class="pz-ai-msg-err">${escHtml(m.text)}</div>`;
      return `
        <div class="pz-ai-msg-ai">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:10px;font-family:monospace;color:var(--ai-muted);">
            <span>${escHtml(m.model || activeModelId(cfg))}</span>
            <button type="button" data-ai-copy="${idx}" style="display:inline-flex;align-items:center;gap:4px;background:none;border:none;color:inherit;cursor:pointer;">${ICON.copy}<span>Copy</span></button>
          </div>
          <div class="math-scroll">${safeRenderMath(m.text)}</div>
        </div>`;
    }).join('');

    box.querySelectorAll('[data-ai-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = chatHistory[Number(btn.dataset.aiCopy)];
        if (item && navigator.clipboard) {
          navigator.clipboard.writeText(toCleanCopyText(item.text)).catch(() => {});
          btn.querySelector('span').textContent = 'Copied';
          setTimeout(() => { btn.querySelector('span').textContent = 'Copy'; }, 1300);
        }
      });
    });

    applyKatex(box);
    requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
  }

  async function callGeminiOnce(model, promptText, ctxText) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const contents = [];
    for (const m of chatHistory.slice(-6)) {
      if (m.role === 'user') contents.push({ role: 'user', parts: [{ text: m.text }] });
      else if (m.role === 'assistant' && m.text !== 'Thinking...') contents.push({ role: 'model', parts: [{ text: m.text }] });
    }
    contents.push({
      role: 'user',
      parts: [{ text: `CONTEXT:\n${ctxText}\n\nREQUEST:\n${promptText}` }]
    });
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.message || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    const text = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!text) throw new Error('Model returned an empty response.');
    return { text, model };
  }

  async function callGemini(promptText, ctxText) {
    const model = activeModelId(cfg);
    return await callGeminiOnce(model, promptText, ctxText);
  }

  async function callOpenAI(promptText, ctxText) {
    const model = activeModelId(cfg);
    const url = (cfg.baseUrl || 'https://api.openai.com/v1/chat/completions').trim();
    const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
    for (const m of chatHistory.slice(-6)) {
      if (m.role === 'user' || m.role === 'assistant') messages.push({ role: m.role, content: m.text });
    }
    messages.push({ role: 'user', content: `CONTEXT:\n${ctxText}\n\nREQUEST:\n${promptText}` });
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({ model, messages })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Request failed (${res.status})`);
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Model returned an empty response.');
    return text;
  }

  async function sendPrompt(rawText) {
    const text = String(rawText || '').trim();
    if (!text || isBusy) return;
    ensureUI();
    cfg = loadCfg();

    if (!cfg.apiKey) {
      settingsOpen = true;
      document.getElementById('pzAiSettingsPanel').classList.remove('hidden');
      document.getElementById('pzAiApiKey').focus();
      chatHistory.push({ role: 'error', text: 'API key missing. Paste your API key above and click Save Settings.' });
      renderMessages();
      return;
    }

    const ctx = getCurrentContext();
    document.getElementById('pzAiInput').value = '';
    chatHistory.push({ role: 'user', text });
    const pendingIdx = chatHistory.push({ role: 'assistant', text: 'Thinking...', model: activeModelId(cfg) }) - 1;
    renderMessages();

    isBusy = true;
    document.getElementById('pzAiSendBtn').disabled = true;
    try {
      const res = cfg.provider === 'gemini'
        ? await callGemini(text, ctx.text)
        : { text: await callOpenAI(text, ctx.text), model: activeModelId(cfg) };
      chatHistory[pendingIdx] = { role: 'assistant', text: res.text, model: res.model };
    } catch (err) {
      chatHistory[pendingIdx] = { role: 'error', text: err?.message || 'Network or API error.' };
    } finally {
      isBusy = false;
      document.getElementById('pzAiSendBtn').disabled = false;
      renderMessages();
    }
  }

  function openDrawer(autoPrompt) {
    ensureUI();
    cfg = loadCfg();
    applyThemeVars();
    const ctx = getCurrentContext();
    if (ctx.id && ctx.id !== lastCtxId) {
      lastCtxId = ctx.id;
      chatHistory = [];
    }
    const lbl = document.getElementById('pzAiContextLabel');
    if (lbl) lbl.textContent = ctx.label;
    syncSettingsUI();
    if (!cfg.apiKey) {
      settingsOpen = true;
      document.getElementById('pzAiSettingsPanel').classList.remove('hidden');
    }
    renderMessages();
    document.getElementById('pzAiOverlay').classList.remove('hidden');
    document.getElementById('pzAiDrawer').classList.remove('pz-closed');
    if (autoPrompt && cfg.apiKey) sendPrompt(autoPrompt);
  }

  function closeDrawer() {
    document.getElementById('pzAiOverlay')?.classList.add('hidden');
    document.getElementById('pzAiDrawer')?.classList.add('pz-closed');
  }

  // On NCERTZero pages, mount a minimal monochrome floating pill button
  if (isNcertPage()) {
    const mountFab = () => {
      if (document.getElementById('pzAiFab')) return;
      ensureUI();
      const fab = document.createElement('button');
      fab.id = 'pzAiFab';
      fab.type = 'button';
      fab.title = 'AI Explainer (Alt+A)';
      fab.innerHTML = `${ICON.ai}<span>Explain</span>`;
      fab.addEventListener('click', () => openDrawer());
      document.body.appendChild(fab);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountFab);
    else mountFab();
  }

  window.PYQPrivateAI = {
    open: openDrawer,
    close: closeDrawer,
    buttonHtml: () => `<button type="button" onclick="window.PYQPrivateAI && window.PYQPrivateAI.open()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold surface-card border border-[var(--border-col)] hover:opacity-80 transition cursor-pointer" title="AI Explainer (Alt+A)">${ICON.ai}<span>Explain</span></button>`
  };
})();
