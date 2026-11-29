// Variable Mapping: o -> pendingTransitionPath, s -> setPendingTransitionPath

let pendingTransitionPath = null;

// NOTE: module id: 842365
export function getPendingTransitionPath() {
  return pendingTransitionPath;
}

// NOTE: module id: 842365
export function setPendingTransitionPath(pathname) {
  pendingTransitionPath = pathname || null;
}
