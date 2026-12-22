// =============================================================================
// ui/text-shadows.js
// Text line shadow helper.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// Helper: Apply line-by-line shadow (from movies app)
export function applyTextLineShadows(el, shadowValue) {
if (!el) return;

if (el.dataset.originalHtml === undefined) {
  el.dataset.originalHtml = el.innerHTML;
}
const originalHtml = el.dataset.originalHtml;
if (!originalHtml) return;

if (el.clientHeight <= 0 && el.offsetHeight <= 0) {
  if (el.textContent.trim().length > 0) {
    requestAnimationFrame(() => applyTextLineShadows(el, shadowValue));
  }
  return;
}

el.innerHTML = originalHtml;

const tokens = [];
function tokenize(node) {
  const children = Array.from(node.childNodes);
  for (let child of children) {
    if (child.nodeType === Node.TEXT_NODE) {
      const parts = child.textContent.match(/(\s+|\S+)/g) || [];
      const fragment = document.createDocumentFragment();
      for (let p of parts) {
        const span = document.createElement('span');
        span.textContent = p;
        fragment.appendChild(span);
        tokens.push({ span, isSpace: /\s+/.test(p) });
      }
      node.replaceChild(fragment, child);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const span = document.createElement('span');
      node.replaceChild(span, child);
      span.appendChild(child);
      tokens.push({ span, isSpace: false });
    }
  }
}

tokenize(el);

const lines = [];
let currentLine = [];
let lastTop = null;

for (let token of tokens) {
  if (token.isSpace && currentLine.length === 0) continue; 
  
  const top = token.span.getBoundingClientRect().top;
  if (lastTop === null) lastTop = top;

  if (!token.isSpace && Math.abs(top - lastTop) > 3) {
    lines.push(currentLine);
    currentLine = [token];
    lastTop = top;
  } else {
    currentLine.push(token);
  }
}
if (currentLine.length > 0) lines.push(currentLine);

if (lines.length > 0) {
  lines.forEach(line => {
    while (line.length > 0 && line[0].isSpace) {
      line.shift();
    }
  });
}

el.innerHTML = '';
lines.forEach((line, index) => {
  const lineSpan = document.createElement('span');
  lineSpan.style.display = 'inline-block';
  lineSpan.style.position = 'relative';
  lineSpan.style.zIndex = (50 - index).toString();
  
  if (index > 0) {
    lineSpan.style.backgroundColor = 'currentcolor';
    lineSpan.style.backgroundImage = shadowValue;
    lineSpan.style.webkitBackgroundClip = 'text';
    lineSpan.style.backgroundClip = 'text';
    lineSpan.style.webkitTextFillColor = 'transparent';
  }
  
  line.forEach(token => {
    while (token.span.firstChild) {
      lineSpan.appendChild(token.span.firstChild);
    }
  });
  el.appendChild(lineSpan);
});
}
