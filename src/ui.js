import { LANGUAGES } from "./rose/data/languages";
import { trName } from "./langNamesTr.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pad = (s, n) => (s.length >= n ? s.slice(0, n) : s + " ".repeat(n - s.length));
const low = (name) => trName(name).toLocaleLowerCase("tr");

// ---------- terminal script: [time, html] ----------
let LOG = [];
export function buildLog(spots, spotStart, spotDur, finalAt) {
  const L = [
    [0.05, `<span class="d">▸</span> noto yazı tipleri yükleniyor ····· <span class="ok">tamam</span>`],
    [0.3, `<span class="d">▸</span> glif atlası hazırlanıyor 4096² ··· <span class="ok">tamam</span>`],
  ];
  // stream every language as it lands in the bud
  const t0 = 0.55, t1 = 5.2;
  LANGUAGES.forEach((l, i) => {
    const t = t0 + ((t1 - t0) * i) / LANGUAGES.length;
    L.push([t, `<span class="ok">+</span> ${esc(pad(low(l.name), 16))} <span class="n">${esc(l.phrase)}</span>`]);
  });
  L.push([3.0, `<span class="k">sap</span>    1.236 kelime aşağı doğru büyüyor`]);
  L.push([5.5, `<span class="k">çiçek</span>  19.200 yaprak kelimesi açılıyor`]);
  L.push([8.0, `<span class="d">▸</span> yapraklar açılıyor · dıştan → içe`]);
  L.push([10.5, `<span class="d">▸</span> yakın çekim · derinlik odağı açık`]);
  L.push([14.5, `<span class="d">▸</span> alt taraf · çanak yapraklar`]);
  L.push([17.0, `<span class="d">▸</span> yörünge · portre görünüm`]);
  spots.forEach((s, i) => {
    L.push([spotStart + i * spotDur, `<span class="k">okuma</span>  ${esc(pad(low(s.name), 10))} → <span class="n">${esc(s.phrase)}</span>`]);
  });
  L.push([finalAt, `<span class="ok">✓</span> 22.186 ifade · 117 dil · 1 gül`]);
  L.push([finalAt + 0.9, `<span class="k">aşk</span>    çeviriye ihtiyaç duymaz`]);
  LOG = L.sort((a, b) => a[0] - b[0]);
}

const VISIBLE_LINES = 9;
let lastLogKey = "";

export function updateUI(t, snap, duration, extra) {
  $("sent").textContent = snap.sentenceCount.toLocaleString("tr-TR");
  $("langs").textContent = String(snap.languageCount);

  // phase chips: reached = on, latest reached = now
  const chips = [...document.querySelectorAll("#chips span")];
  let cur = -1;
  chips.forEach((c, i) => { const on = t >= parseFloat(c.dataset.from); c.classList.toggle("on", on); if (on) cur = i; });
  chips.forEach((c, i) => c.classList.toggle("now", i === cur));

  const s = Math.floor(Math.min(t, duration));
  $("timer").textContent = `00:${String(s).padStart(2, "0")}`;
  $("progress").style.width = `${Math.min(100, (t / duration) * 100)}%`;

  // quote
  const q = extra.quote;
  $("quote").style.opacity = q.toFixed(3);
  $("quote").style.transform = `translateY(${(1 - q) * 10}px)`;

  // love message + song
  $("love").style.opacity = extra.love.toFixed(3);
  $("love").style.transform = `translateY(${(1 - extra.love) * 10}px)`;
  $("music").style.opacity = extra.music.toFixed(3);
  $("music").style.transform = `translateY(${(1 - extra.music) * 10}px)`;
  $("music").style.pointerEvents = extra.music > 0.5 ? "auto" : "none";

  // language spotlight card
  const spot = $("spot");
  if (extra.spot && extra.spot.alpha > 0.001) {
    const name = trName(extra.spot.name);
    if ($("spotLang").textContent !== name) {
      $("spotLang").textContent = name;
      $("spotNative").textContent = extra.spot.phrase;
      $("spotNative").style.fontFamily = extra.spot.fontFamily;
      $("spotNative").dir = extra.spot.rtl ? "rtl" : "ltr";
    }
    spot.style.opacity = extra.spot.alpha.toFixed(3);
    spot.style.transform = `translateY(${(1 - extra.spot.alpha) * 12}px)`;
  } else spot.style.opacity = "0";

  // terminal
  let n = 0;
  while (n < LOG.length && LOG[n][0] <= t) n++;
  const blink = Math.floor(t * 2) % 2 === 0;
  const key = n + ":" + blink;
  if (key !== lastLogKey) {
    lastLogKey = key;
    const lines = LOG.slice(Math.max(0, n - VISIBLE_LINES), n).map((l) => `<div>${l[1]}</div>`);
    lines.push(`<div><span class="d">›</span>${blink ? '<span class="caret"></span>' : ""}</div>`);
    $("log").innerHTML = lines.join("");
  }
}
