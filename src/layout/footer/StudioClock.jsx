'use client';

// Variable Mapping: e -> time, i -> setTime, t -> updateTime, r -> interval
import { useEffect, useState } from 'react';
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682

// NOTE: module id: 297428
export function StudioClock() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Europe/Vienna',
    });
    const updateTime = () => setTime(formatter.format(new Date()));
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="text-mono-sm text-foreground-muted">
      {time ? translate('common.footer.studioClock', { time }) : ''}
    </span>
  );
}
