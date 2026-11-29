// Variable Mapping: l -> useBlackFridayPhase, e -> phase, t -> setPhase
import { useEffect, useState } from 'react';
import { blackFridayPhases } from '@/lib/config/blackFriday.config'; // NOTE: module id: 144143
import { getBlackFridayPhase } from '@/lib/black-friday/getBlackFridayPhase'; // NOTE: module id: 144143

// NOTE: module id: 335900
export function useBlackFridayPhase() {
  const [phase, setPhase] = useState(() => getBlackFridayPhase());

  useEffect(() => {
    const launch = new URLSearchParams(window.location.search).get('launch');
    if (blackFridayPhases.includes(launch)) setPhase(launch);
  }, []);

  return phase;
}
