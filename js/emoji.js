// Sostituisce le emoji con le icone pastello di picons.js, ovunque compaiano nella pagina
// (contatori, fumetti, pulsanti, testi di content.js…), anche quando il testo cambia.
import { PICONS } from "./picons.js";

const VS = "️";
const keys = Object.keys(PICONS).sort((a, b) => b.length - a.length);
const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RE = new RegExp(`(?:${keys.map(esc).join("|")})${VS}?`, "gu");
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "TITLE"]);

let transform = (t) => t;

function replaceIn(node) {
  let text = node.nodeValue;
  const tx = transform(text);
  if (tx !== text) { node.nodeValue = tx; text = tx; }
  RE.lastIndex = 0;
  if (!RE.test(text)) return;
  RE.lastIndex = 0;
  const frag = document.createDocumentFragment();
  let last = 0, m;
  while ((m = RE.exec(text))) {
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    const k = m[0].replace(VS, "");
    const span = document.createElement("span");
    span.className = "pi";
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = PICONS[k] || PICONS[m[0]] || "";
    frag.appendChild(span);
    last = m.index + m[0].length;
  }
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  node.parentNode.replaceChild(frag, node);
}

function walk(root) {
  if (root.nodeType === 3) { if (root.parentNode && !SKIP.has(root.parentNode.nodeName)) replaceIn(root); return; }
  if (root.nodeType !== 1 || SKIP.has(root.nodeName) || root.namespaceURI === "http://www.w3.org/2000/svg") return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentNode && !SKIP.has(n.parentNode.nodeName) && !(n.parentNode.closest && n.parentNode.closest("svg")) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const list = [];
  while (tw.nextNode()) list.push(tw.currentNode);
  list.forEach(replaceIn);
}

export function startEmojiIcons(root = document.body, textTransform) {
  if (textTransform) transform = textTransform;
  walk(root);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "characterData") walk(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true });
}
