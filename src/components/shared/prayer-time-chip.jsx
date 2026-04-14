"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

const PRAYER_ORDER = [
  { key: "Fajr", label: "الفجر" },
  { key: "Dhuhr", label: "الظهر" },
  { key: "Asr", label: "العصر" },
  { key: "Maghrib", label: "المغرب" },
  { key: "Isha", label: "العشاء" },
];

function parsePrayerTimeToDate(timeString) {
  const now = new Date();
  const [hourStr, minuteStr] = String(timeString || "00:00").split(":");
  const prayerDate = new Date(now);

  prayerDate.setHours(Number(hourStr), Number(minuteStr), 0, 0);

  return prayerDate;
}

function formatRemaining(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return `${hh}:${mm}:${ss}`;
}

function resolveNextPrayer(timings) {
  if (!timings) {
    return {
      prayerName: "الفجر",
      prayerTime: "--:--",
      nextPrayerDate: null,
    };
  }

  const now = new Date();

  for (const prayer of PRAYER_ORDER) {
    const rawTime = timings?.[prayer.key];
    if (!rawTime) continue;

    const cleanTime = String(rawTime).split(" ")[0];
    const prayerDate = parsePrayerTimeToDate(cleanTime);

    if (prayerDate > now) {
      return {
        prayerName: prayer.label,
        prayerTime: cleanTime,
        nextPrayerDate: prayerDate,
      };
    }
  }

  // إذا انتهت جميع صلوات اليوم، القادمة تكون فجر اليوم التالي
  const nextFajrRaw = timings?.Fajr || "00:00";
  const nextFajrClean = String(nextFajrRaw).split(" ")[0];
  const nextFajrDate = parsePrayerTimeToDate(nextFajrClean);
  nextFajrDate.setDate(nextFajrDate.getDate() + 1);

  return {
    prayerName: "الفجر",
    prayerTime: nextFajrClean,
    nextPrayerDate: nextFajrDate,
  };
}

export default function PrayerTimeChip({
  defaultLatitude = 21.389082,
  defaultLongitude = 39.857910,
  iconSrc = "/images/icons/mosque.png",
  iconSize = 30,
  className = "",
  refreshIntervalMs = 60 * 60 * 1000, // تحديث المواقيت كل ساعة
  method = 4, // Umm al-Qura University, Makkah
  school = 0,
}) {
  const [coords, setCoords] = useState({
    latitude: defaultLatitude,
    longitude: defaultLongitude,
  });

  const [timings, setTimings] = useState(null);
  const [isLocationResolved, setIsLocationResolved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [remaining, setRemaining] = useState("--:--:--");
  const [nextPrayerName, setNextPrayerName] = useState("الفجر");
  const [nextPrayerTime, setNextPrayerTime] = useState("--:--");

  const endpoint = useMemo(() => {
    const params = new URLSearchParams({
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
      method: String(method),
      school: String(school),
    });

    return `https://api.aladhan.com/v1/timings?${params.toString()}`;
  }, [coords.latitude, coords.longitude, method, school]);

  // تحديد الموقع (اختياري)
  useEffect(() => {
    let isMounted = true;

    if (!("geolocation" in navigator)) {
      setIsLocationResolved(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMounted) return;

        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setIsLocationResolved(true);
      },
      () => {
        if (!isMounted) return;
        setIsLocationResolved(true);
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 10 * 60 * 1000,
      }
    );

    return () => {
      isMounted = false;
    };
  }, []);

  // جلب المواقيت
  useEffect(() => {
    if (!isLocationResolved) return;

    let isMounted = true;

    async function loadPrayerTimes() {
      try {
        setHasError(false);

        const response = await fetch(endpoint, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Prayer API failed: ${response.status}`);
        }

        const data = await response.json();
        const nextTimings = data?.data?.timings || null;

        if (!isMounted) return;

        setTimings(nextTimings);

        const nextPrayer = resolveNextPrayer(nextTimings);
        setNextPrayerName(nextPrayer.prayerName);
        setNextPrayerTime(nextPrayer.prayerTime);

        if (nextPrayer.nextPrayerDate) {
          setRemaining(formatRemaining(nextPrayer.nextPrayerDate - new Date()));
        }
      } catch (error) {
        console.error("Failed to load prayer times:", error);
        if (!isMounted) return;
        setHasError(true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPrayerTimes();

    const intervalId = window.setInterval(loadPrayerTimes, refreshIntervalMs);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [endpoint, isLocationResolved, refreshIntervalMs]);

  // العد التنازلي كل ثانية
  useEffect(() => {
    if (!timings) return;

    const tick = () => {
      const nextPrayer = resolveNextPrayer(timings);

      setNextPrayerName(nextPrayer.prayerName);
      setNextPrayerTime(nextPrayer.prayerTime);

      if (nextPrayer.nextPrayerDate) {
        setRemaining(formatRemaining(nextPrayer.nextPrayerDate - new Date()));
      } else {
        setRemaining("--:--:--");
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);

    return () => window.clearInterval(intervalId);
  }, [timings]);

const titleText =
  isLoading || !isLocationResolved
    ? "جاري تحميل مواقيت الصلاة..."
    : hasError
    ? "تعذر جلب مواقيت الصلاة"
    : `${nextPrayerName} ${nextPrayerTime} • متبقي ${remaining}`;

  return (
<div
  className={`flex items-center gap-2 rounded-full px-3 py-1.5 min-w-[290px] ${className}`.trim()}
  title={titleText}
  aria-label={titleText}
>
      <Image
        src={iconSrc}
        alt="مواقيت الصلاة"
        width={iconSize}
        height={iconSize}
        className="object-contain"
      />

{isLoading || !isLocationResolved ? (
  <span className="text-sm font-light text-foreground/80 whitespace-nowrap">
    جاري التحميل...
  </span>
) : hasError ? (
  <span className="text-sm font-light text-foreground/80 whitespace-nowrap">
    تعذر جلب المواقيت
  </span>
) : (
  <div className="flex items-center gap-1 text-sm font-light text-foreground/80 whitespace-nowrap">
    <span>{nextPrayerName}</span>
    <span className="tabular-nums">{nextPrayerTime}</span>
    <span className="text-foreground/50">•</span>
    <span>متبقي</span>
    <span className="inline-block min-w-[74px] text-center tabular-nums">
      {remaining}
    </span>
  </div>
)}
    </div>
  );
}