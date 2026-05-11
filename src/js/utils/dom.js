export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

export function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

export function createEl(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === 'className') el.className = value;
    else if (key === 'innerHTML') el.innerHTML = value;
    else if (key === 'textContent') el.textContent = value;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else if (key === 'disabled' || key === 'checked' || key === 'selected') {
      if (value) el.setAttribute(key, '');
      // Boolean attributes: only set if truthy, don't set if falsy
    }
    else el.setAttribute(key, value);
  });
  if (Array.isArray(children)) {
    children.forEach(child => {
      if (typeof child === 'string') el.appendChild(document.createTextNode(child));
      else if (child instanceof Node) el.appendChild(child);
    });
  }
  return el;
}

export function clearEl(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}
