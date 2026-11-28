import { useEffect, useState } from "react";

export function getCountdown(target, now = new Date()) {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalDays: 0 };
  }
  let months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  const anchor = new Date(now);
  anchor.setMonth(anchor.getMonth() + months);
  if (anchor > target) {
    months -= 1;
    anchor.setMonth(anchor.getMonth() - 1);
  }
  const rest = target.getTime() - anchor.getTime();
  return {
    months,
    days: Math.floor(rest / 86400000),
    hours: Math.floor((rest / 3600000) % 24),
    minutes: Math.floor((rest / 60000) % 60),
    seconds: Math.floor((rest / 1000) % 60),
    totalDays: Math.ceil(diff / 86400000),
  };
}

export function useCountdown(isoDate) {
  const [value, setValue] = useState(() => (isoDate ? getCountdown(new Date(isoDate)) : null));

  useEffect(() => {
    if (!isoDate) return;
    const target = new Date(isoDate);
    setValue(getCountdown(target));
    const id = window.setInterval(() => setValue(getCountdown(target)), 1000);
    return () => window.clearInterval(id);
  }, [isoDate]);

  return value;
}
