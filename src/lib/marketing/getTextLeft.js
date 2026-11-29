// Variable Mapping: e -> element, t -> text, r -> range

// NOTE: module id: 76624
export function getTextLeft(element) {
  const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => node.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
  }).nextNode();
  if (!text) return element.getBoundingClientRect().left;

  const range = document.createRange();
  range.selectNodeContents(text);
  return range.getBoundingClientRect().left;
}
