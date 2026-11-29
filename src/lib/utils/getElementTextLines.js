// Variable Mapping: u -> element, D -> text, e -> firstChild, t -> range, r -> lines, n -> line, l -> previousTop

// NOTE: module id: 798851
export function getElementTextLines(element) {
  const text = element.innerText || '';
  if (text.trim().length === 0) return [];
  if (text.includes('\n')) return text.split('\n').filter((line) => line.length > 0);

  const firstChild = element.firstChild;
  if (!firstChild || firstChild.nodeType !== Node.TEXT_NODE) return [text];

  const range = document.createRange();
  const lines = [];
  let line = '';
  let previousTop = null;
  const length = firstChild.length;

  for (let index = 0; index < text.length && index < length; index++) {
    range.setStart(firstChild, index);
    range.setEnd(firstChild, index + 1);
    const bounds = range.getBoundingClientRect();
    if (previousTop !== null && Math.abs(bounds.top - previousTop) > 2) {
      if (line.length > 0) lines.push(line);
      line = '';
    }
    line += text[index];
    previousTop = bounds.top;
  }
  if (line.length > 0) lines.push(line);
  return lines.length > 0 ? lines : [text];
}
