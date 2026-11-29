// Variable Mapping: e -> storedFirstTouch
import { FIRST_TOUCH_STORAGE_KEY, readFirstTouch } from '@/lib/attribution/firstTouch'; // NOTE: module id: 746374

// NOTE: module id: 746374
export function getFirstTouchAttribution() {
  try {
    const storedFirstTouch = sessionStorage.getItem(FIRST_TOUCH_STORAGE_KEY);
    if (storedFirstTouch) return JSON.parse(storedFirstTouch);
  } catch {}

  return readFirstTouch();
}
