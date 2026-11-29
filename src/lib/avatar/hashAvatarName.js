// Variable Mapping: e -> name, a -> hash, t -> index

// NOTE: module id: 813920
export function hashAvatarName(name) {
  let hash = 0;
  for (let index = 0; index < name.length; index++) {
    hash = (hash << 5) - hash + name.charCodeAt(index);
    hash &= hash;
  }
  return Math.abs(hash);
}
