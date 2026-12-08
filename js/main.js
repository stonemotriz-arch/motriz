/* =========================================================
   ELETRIC BRASIL (versão 1) – interações e animações
   ========================================================= */
(function () {
  "use strict";

  const cfg = window.MOVE_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  const state = {
    color: (cfg.cores && cfg.cores[0]) || { id: "azul", nome: "Azul", hex: "#2F6FDE" },
    economiaMes: 0
  };

  /* ---------- Meta Pixel ---------- */
  if (cfg.pixelId) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq("init", cfg.pixelId);
    window.fbq("track", "PageView");
  }

  /* ---------- WhatsApp ---------- */
  function waUrl(key) {
    const msgs = cfg.mensagens || {};
    let msg = msgs[key] || msgs.padrao || "Olá!";
    msg = msg.replace("{cor}", state.color.nome).replace("{economia}", brl.format(state.economiaMes));
    const num = String(cfg.whatsapp || "").replace(/\D/g, "");
    return (num ? "https://wa.me/" + num : "https://wa.me/") + "?text=" + encodeURIComponent(msg);
  }
  function refreshWa() {
    $$("[data-wa]").forEach((a) => { a.href = waUrl(a.dataset.wa); });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-wa]");
    if (!a) return;
    a.href = waUrl(a.dataset.wa);
    if (!cfg.whatsapp) console.warn("[Eletric Brasil] Número de WhatsApp ainda não configurado em js/config.js");
    if (window.fbq) {
      window.fbq("track", "Contact", { content_name: a.dataset.wa });
      window.fbq("track", "Lead", { content_name: "Vespa Elétrica", value: cfg.precoAVista || 15500, currency: "BRL" });
    }
  });

  /* ---------- dados da empresa no rodapé ---------- */
  function fmtPhone(n) {
    const d = String(n || "").replace(/\D/g, "").replace(/^55/, "");
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return d;
  }
  $$("[data-cfg]").forEach((el) => {
    const path = el.dataset.cfg;
    const val = path === "whatsappFmt" ? fmtPhone(cfg.whatsapp) : path.split(".").reduce((o, k) => (o ? o[k] : ""), cfg);
    if (val) el.textContent = val;
    else el.innerHTML = '<span class="tbd">Pendente</span>';
  });
  const y = $("[data-year]"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- fotos (troca automática do placeholder) ---------- */
  const EXTS = [".webp", ".png", ".jpg", ".jpeg"];
  function ensurePlaceholder(el) {
    if ($(".ph", el)) return;
    const ph = document.createElement("div");
    ph.className = "ph";
    ph.innerHTML = '<svg><use href="#i-camera"/></svg><b></b><code></code>';
    el.appendChild(ph);
  }
  function loadPhoto(el) {
    ensurePlaceholder(el);
    const base = el.dataset.photo;
    $("b", $(".ph", el)).textContent = el.dataset.label || "Foto";
    $("code", $(".ph", el)).textContent = base.replace("assets/", "") + ".png / .jpg";
    const token = (el._token = (el._token || 0) + 1);
    let i = 0;
    const tryNext = () => {
      if (i >= EXTS.length) { if (token === el._token) { el.classList.remove("has-img"); const old = $("img", el); if (old) old.remove(); } return; }
      const img = new Image();
      img.alt = el.dataset.label || "";
      img.decoding = "async";
      img.onload = () => {
        if (token !== el._token) return;
        const old = $("img", el); if (old) old.remove();
        el.prepend(img);
        el.classList.add("has-img", "swap");
      };
      img.onerror = () => { i++; tryNext(); };
      img.src = base + EXTS[i];
    };
    tryNext();
  }
  $$("[data-photo]").forEach(loadPhoto);

  /* ---------- cores ---------- */
  function setColor(id, silent) {
    const c = (cfg.cores || []).find((x) => x.id === id);
    if (!c) return;
    state.color = c;
    document.documentElement.style.setProperty("--moto", c.hex);
    $$("[data-color-name]").forEach((el) => {
      if (silent || reduce) { el.textContent = c.nome; return; }
      el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.75,.2,1)" });
      el.textContent = c.nome;
    });
    $$("[data-color-id]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.colorId === id)));
    panColor(c);
    refreshWa();
  }

  // foto da cor escolhida + miniaturas para trocar de ângulo
  function showColorPhoto(src) {
    const frame = $("[data-color-frame]");
    if (!frame || !src) return;
    const img = $("img", frame);
    $$("[data-color-thumbs] button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.src === src)));
    if (img.getAttribute("src") === src) return;
    img.src = src;
    img.alt = "Vespa Elétrica na cor " + state.color.nome.toLowerCase();
    if (!reduce) img.animate([{ opacity: 0.15, transform: "scale(1.04)" }, { opacity: 1, transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.75,.2,1)" });
  }
  function panColor(c) {
    const frame = $("[data-color-frame]");
    if (!frame) return;
    const fotos = c.fotos || [];
    const thumbs = $("[data-color-thumbs]");
    if (thumbs) {
      thumbs.innerHTML = "";
      fotos.forEach((src, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "ct"; b.dataset.src = src;
        b.setAttribute("aria-label", "Foto " + (i + 1) + " da cor " + c.nome);
        b.innerHTML = '<img src="' + src + '" alt="" loading="lazy" decoding="async">';
        b.addEventListener("click", () => showColorPhoto(src));
        thumbs.appendChild(b);
      });
    }
    showColorPhoto(fotos[0]);
    const nophoto = $("[data-color-nophoto]", frame);
    nophoto.hidden = fotos.length > 0;
    nophoto.textContent = "Pendente: foto da cor " + c.nome.toLowerCase();
    const play = $("[data-color-video]", frame);
    play.hidden = !c.video;
    play.dataset.video = c.video || "";
    play.dataset.label = c.nome;
  }
  // tocar na foto grande abre em tela cheia
  const colorImg = $("[data-color-frame] img");
  if (colorImg) colorImg.addEventListener("click", () => openViewer("img", colorImg.src, colorImg.alt));
  function buildSwatches() {
    const list = $("[data-swatches]");
    const pick = $("[data-color-pick]");
    (cfg.cores || []).forEach((c) => {
      if (list) {
        const b = document.createElement("button");
        b.className = "sw"; b.type = "button";
        b.style.setProperty("--c", c.hex);
        b.setAttribute("aria-label", "Ver a cor " + c.nome);
        b.title = c.nome;
        b.addEventListener("click", () => {
          setColor(c.id);
          const sec = $("#cores");
          if (sec) sec.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        });
        list.appendChild(b);
      }
      if (pick) {
        const b = document.createElement("button");
        b.className = "cp"; b.type = "button";
        b.style.setProperty("--c", c.hex);
        b.dataset.colorId = c.id;
        b.setAttribute("role", "radio");
        b.innerHTML = "<i></i>" + c.nome;
        b.addEventListener("click", () => setColor(c.id));
        pick.appendChild(b);
      }
    });
    if (pick) pick.setAttribute("role", "radiogroup");
  }
  buildSwatches();
  setColor(cfg.corInicial || state.color.id, true);

  /* ---------- visualizador em tela cheia (fotos e vídeos) ---------- */
  const viewer = $("[data-viewer]");
  const vBody = viewer && $("[data-viewer-body]", viewer);
  function openViewer(kind, src, label) {
    if (!viewer) return;
    vBody.innerHTML = "";
    if (kind === "video") {
      const v = document.createElement("video");
      v.src = src; v.controls = true; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
      v.setAttribute("playsinline", "");
      vBody.appendChild(v);
      v.play().catch(() => {});
    } else {
      const im = document.createElement("img");
      im.src = src; im.alt = label || "";
      vBody.appendChild(im);
    }
    if (typeof viewer.showModal === "function") viewer.showModal(); else viewer.setAttribute("open", "");
    document.documentElement.classList.add("no-scroll");
    pauseReels();
  }
  function closeViewer() {
    if (!viewer) return;
    const v = $("video", vBody); if (v) v.pause();
    if (viewer.open && typeof viewer.close === "function") viewer.close(); else viewer.removeAttribute("open");
  }
  if (viewer) {
    viewer.addEventListener("close", () => { vBody.innerHTML = ""; document.documentElement.classList.remove("no-scroll"); syncReels(); });
    $("[data-viewer-close]", viewer).addEventListener("click", closeViewer);
    viewer.addEventListener("click", (e) => { if (e.target === viewer || e.target === vBody) closeViewer(); });
  }
  $$("[data-img]").forEach((b) => b.addEventListener("click", () => openViewer("img", b.dataset.img, $("img", b).alt)));
  $$("[data-video]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.video) openViewer("video", b.dataset.video, b.dataset.label); }));

  /* ---------- reels: toca só o que está visível ---------- */
  const reels = $$(".reel");
  const reelVis = new Map();
  function pauseReels() { reels.forEach((r) => { const v = $("video", r); if (v && !v.paused) v.pause(); r.classList.remove("is-playing"); }); }
  function syncReels() {
    if (reduce || (viewer && viewer.open)) return;
    const wide = window.innerWidth >= 960;
    let best = null; let bestR = 0;
    reels.forEach((r) => { const ratio = reelVis.get(r) || 0; if (ratio > bestR) { bestR = ratio; best = r; } });
    reels.forEach((r) => {
      const v = $("video", r);
      const shouldPlay = wide ? (reelVis.get(r) || 0) > 0.55 : (r === best && bestR > 0.55);
      if (shouldPlay) { if (v.paused) v.play().then(() => r.classList.add("is-playing")).catch(() => {}); }
      else if (!v.paused) { v.pause(); r.classList.remove("is-playing"); }
    });
  }
  if (reels.length) {
    const reelIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => reelVis.set(en.target, en.intersectionRatio));
      syncReels();
    }, { threshold: [0, 0.3, 0.55, 0.8, 1] });
    reels.forEach((r) => reelIO.observe(r));
  }

  /* ---------- texto dividido em palavras ---------- */
  $$(".split").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  /* ---------- reveal ao rolar ---------- */
  $$("[data-delay]").forEach((el) => el.style.setProperty("--d", el.dataset.delay));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .split, .section__head, .hl").forEach((el) => io.observe(el));

  /* ---------- contadores ---------- */
  const fmtInt = new Intl.NumberFormat("pt-BR");
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      const el = en.target;
      const end = Number(el.dataset.count);
      if (reduce || end === 0) { el.textContent = fmtInt.format(end); return; }
      const dur = 1600; const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmtInt.format(Math.round(end * e));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- scroll: header, progresso, flutuantes, passos ---------- */
  const header = $(".header");
  const bar = $(".progress span");
  const waFloat = $(".wa-float");
  const mbar = $(".mbar");
  const hero = $(".hero");
  const stepsWrap = $("[data-steps]");
  const stepsLine = stepsWrap && $(".steps__line", stepsWrap);
  const steps = stepsWrap ? $$(".step", stepsWrap) : [];
  const finalSec = $(".final");
  const heroCta = $(".hero__ctas");
  let ticking = false;

  function onScroll() {
    ticking = false;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    header.classList.toggle("is-scrolled", sy > 20);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;

    const pastHero = sy > hero.offsetHeight * 0.7;
    const finalRect = finalSec.getBoundingClientRect();
    const atFinal = finalRect.top < vh && finalRect.bottom > 0;
    waFloat.classList.toggle("show", pastHero && !atFinal);
    // barra fixa do celular: aparece sempre que o botão principal do topo não está na tela
    const ctaR = heroCta ? heroCta.getBoundingClientRect() : null;
    const ctaVisible = ctaR && ctaR.top < vh && ctaR.bottom > 0;
    mbar.classList.toggle("show", !ctaVisible && !atFinal);

    if (stepsWrap) {
      const r = stepsWrap.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height || 1)));
      stepsLine.style.setProperty("--p", p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle("is-lit", p >= (i / Math.max(1, steps.length - 1)) * 0.92 + 0.02));
    }
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- hotspots ↔ lista de detalhes ---------- */
  const spots = $$(".hotspot");
  const feats = $$(".feature");
  let spotTimer = null; let spotIdx = 0; let spotUser = false;
  function setSpot(i) {
    spotIdx = i;
    spots.forEach((s) => s.classList.toggle("is-on", Number(s.dataset.spot) === i));
    feats.forEach((f) => f.classList.toggle("is-on", Number(f.dataset.spot) === i));
  }
  function userSpot(i) { spotUser = true; clearInterval(spotTimer); setSpot(i); }
  spots.forEach((s) => {
    s.addEventListener("click", () => {
      const i = Number(s.dataset.spot);
      userSpot(i);
      const f = feats[i];
      if (f && window.innerWidth < 960) f.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
  });
  feats.forEach((f) => {
    f.addEventListener("click", () => userSpot(Number(f.dataset.spot)));
    if (finePointer) f.addEventListener("mouseenter", () => userSpot(Number(f.dataset.spot)));
  });
  if (spots.length) {
    setSpot(0);
    const detailIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        clearInterval(spotTimer);
        if (en.isIntersecting && !spotUser && !reduce) {
          spotTimer = setInterval(() => setSpot((spotIdx + 1) % spots.length), 2600);
        }
      });
    }, { threshold: 0.3 });
    detailIO.observe($(".detail__wrap"));
  }

  /* ---------- tilt 3D, botões magnéticos e parallax ---------- */
  if (finePointer && !reduce) {
    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const yy = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-yy * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
        el.style.boxShadow = "0 30px 60px -30px rgba(12,26,16,.35)";
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; el.style.boxShadow = ""; });
    });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const yy = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.18}px, ${yy * 0.28}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    const stage = $("[data-parallax]");
    if (stage) {
      hero.addEventListener("mousemove", (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const yy = e.clientY / window.innerHeight - 0.5;
        stage.style.transform = `translate(${x * -18}px, ${yy * -14}px)`;
        $$(".chip", stage).forEach((c, i) => { c.style.translate = `${x * (14 + i * 10)}px ${yy * (12 + i * 8)}px`; });
      });
      hero.addEventListener("mouseleave", () => { stage.style.transform = ""; $$(".chip", stage).forEach((c) => { c.style.translate = ""; }); });
    }
  }

  /* ---------- calculadora de economia ---------- */
  const calc = cfg.calculadora || {};
  const inKm = $('[data-in="km"]');
  const inGas = $('[data-in="gas"]');
  const inKml = $('[data-in="kml"]');
  const inKwh = $('[data-in="kwh"]');
  const out = (k) => $(`[data-out="${k}"]`);
  const shown = {};
  function tweenMoney(key, to) {
    const el = out(key); if (!el) return;
    const from = shown[key] || 0; shown[key] = to;
    if (reduce) { el.textContent = brl.format(to); return; }
    const t0 = performance.now(); const dur = 600;
    cancelAnimationFrame(el._raf);
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
      el.textContent = brl.format(from + (to - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }
  function num(el, def) { const v = parseFloat(String(el.value).replace(",", ".")); return isFinite(v) && v >= 0 ? v : def; }
  function updateCalc() {
    const km = num(inKm, calc.kmMes || 600);
    const gas = num(inGas, calc.precoGasolina || 6.29);
    const kml = Math.max(1, num(inKml, calc.consumoGasolina || 35));
    const kwh = num(inKwh, calc.tarifaEnergia || 0.95);
    const custoGas = (km / kml) * gas;
    const custoEle = (km / 100) * (calc.consumoEletrica || 3.5) * kwh;
    const mes = Math.max(0, custoGas - custoEle);
    state.economiaMes = Math.round(mes);
    out("km").textContent = fmtInt.format(km);
    inKm.style.setProperty("--p", ((km - inKm.min) / (inKm.max - inKm.min)) * 100 + "%");
    tweenMoney("gas", custoGas);
    tweenMoney("ele", custoEle);
    tweenMoney("mes", mes);
    tweenMoney("ano", mes * 12);
    const maxV = Math.max(custoGas, custoEle, 1);
    $('[data-bar="gas"]').style.width = (custoGas / maxV) * 100 + "%";
    $('[data-bar="ele"]').style.width = Math.max(2, (custoEle / maxV) * 100) + "%";
    refreshWa();
  }
  if (inKm) {
    inKm.value = calc.kmMes || 600;
    inGas.value = (calc.precoGasolina || 6.29).toFixed(2);
    inKml.value = calc.consumoGasolina || 35;
    inKwh.value = (calc.tarifaEnergia || 0.95).toFixed(2);
    [inKm, inGas, inKml, inKwh].forEach((el) => el.addEventListener("input", updateCalc));
    // anima a primeira vez que a calculadora aparece
    const ecoIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { updateCalc(); ecoIO.disconnect(); }
    }, { threshold: 0.3 });
    ecoIO.observe($(".economy__card"));
    // valores certos para o link do WhatsApp mesmo antes de rolar até lá
    const km = calc.kmMes || 600;
    state.economiaMes = Math.round(Math.max(0, (km / (calc.consumoGasolina || 35)) * (calc.precoGasolina || 6.29) - (km / 100) * (calc.consumoEletrica || 3.5) * (calc.tarifaEnergia || 0.95)));
  }

  /* ---------- FAQ: abre um por vez, com animação ---------- */
  const qas = $$(".qa");
  qas.forEach((d) => {
    const summary = $("summary", d);
    const body = $(".qa__body", d);
    summary.addEventListener("click", (e) => {
      if (reduce) {
        if (!d.open) qas.forEach((o) => { if (o !== d) o.open = false; });
        return;
      }
      e.preventDefault();
      if (d.open) {
        const h = body.offsetHeight;
        body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 320, easing: "cubic-bezier(.2,.75,.2,1)" }).onfinish = () => { d.open = false; };
      } else {
        qas.forEach((o) => {
          if (o !== d && o.open) {
            const ob = $(".qa__body", o);
            ob.animate([{ height: ob.offsetHeight + "px" }, { height: "0px" }], { duration: 280, easing: "cubic-bezier(.2,.75,.2,1)" }).onfinish = () => { o.open = false; };
          }
        });
        d.open = true;
        const h = body.offsetHeight;
        body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.75,.2,1)" });
      }
    });
  });

  refreshWa();
})();
