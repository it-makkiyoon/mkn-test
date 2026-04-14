"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

const WEATHER_CODE_MAP = {
  0: {
    label: "صحو",
    icon: "/weather/clear.png",
  },
  1: {
    label: "مشمس غالبًا",
    icon: "/weather/partly-cloudy.png",
  },
  2: {
    label: "غائم جزئيًا",
    icon: "/weather/partly-cloudy.png",
  },
  3: {
    label: "غائم",
    icon: "/weather/cloudy.png",
  },
  45: {
    label: "ضباب",
    icon: "/weather/fog.png",
  },
  48: {
    label: "ضباب كثيف",
    icon: "/weather/fog.png",
  },
  51: {
    label: "رذاذ خفيف",
    icon: "/weather/drizzle.png",
  },
  53: {
    label: "رذاذ",
    icon: "/weather/drizzle.png",
  },
  55: {
    label: "رذاذ كثيف",
    icon: "/weather/drizzle.png",
  },
  56: {
    label: "رذاذ متجمد خفيف",
    icon: "/weather/drizzle.png",
  },
  57: {
    label: "رذاذ متجمد",
    icon: "/weather/drizzle.png",
  },
  61: {
    label: "مطر خفيف",
    icon: "/weather/rain.png",
  },
  63: {
    label: "مطر",
    icon: "/weather/rain.png",
  },
  65: {
    label: "مطر غزير",
    icon: "/weather/rain.png",
  },
  66: {
    label: "مطر متجمد خفيف",
    icon: "/weather/rain.png",
  },
  67: {
    label: "مطر متجمد",
    icon: "/weather/rain.png",
  },
  71: {
    label: "ثلوج خفيفة",
    icon: "/weather/snow.png",
  },
  73: {
    label: "ثلوج",
    icon: "/weather/snow.png",
  },
  75: {
    label: "ثلوج كثيفة",
    icon: "/weather/snow.png",
  },
  77: {
    label: "حبوب ثلج",
    icon: "/weather/snow.png",
  },
  80: {
    label: "زخات خفيفة",
    icon: "/weather/showers.png",
  },
  81: {
    label: "زخات مطر",
    icon: "/weather/showers.png",
  },
  82: {
    label: "زخات غزيرة",
    icon: "/weather/showers.png",
  },
  85: {
    label: "زخات ثلج خفيفة",
    icon: "/weather/snow.png",
  },
  86: {
    label: "زخات ثلج كثيفة",
    icon: "/weather/snow.png",
  },
  95: {
    label: "عاصفة رعدية",
    icon: "/weather/thunderstorm.png",
  },
  96: {
    label: "عاصفة وبَرَد خفيف",
    icon: "/weather/thunderstorm.png",
  },
  99: {
    label: "عاصفة وبَرَد كثيف",
    icon: "/weather/thunderstorm.png",
  },
};

const DEFAULT_WEATHER = {
  label: "الطقس",
  icon: "/hot-temperature_4850450.png",
};

function getWeatherMeta(code) {
  return WEATHER_CODE_MAP[code] || DEFAULT_WEATHER;
}

async function reverseGeocode(latitude, longitude) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=ar`,
      {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Reverse geocoding failed: ${response.status}`);
    }

    const data = await response.json();
    const address = data?.address || {};

    return (
      address.city ||
      address.town ||
      address.village ||
      address.municipality ||
      address.county ||
      address.state ||
      "موقعك الحالي"
    );
  } catch (error) {
    console.error("Failed to resolve city name:", error);
    return "موقعك الحالي";
  }
}

export default function TemperatureChip({
  defaultLatitude = 21.543333,
  defaultLongitude = 39.172779,
  fallbackCityLabel = "جدة",
  defaultIconSrc = "/hot-temperature_4850450.png",
  className = "",
  refreshIntervalMs = 10 * 60 * 1000,
  iconSize = 30,
  showCity = true,
  showLabel = false,
}) {
  const [coords, setCoords] = useState({
    latitude: defaultLatitude,
    longitude: defaultLongitude,
    isUsingFallback: true,
  });

  const [temperature, setTemperature] = useState(null);
  const [unit, setUnit] = useState("°C");
  const [weatherCode, setWeatherCode] = useState(null);
  const [cityName, setCityName] = useState(fallbackCityLabel);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [locationResolved, setLocationResolved] = useState(false);

  const endpoint = useMemo(() => {
    const params = new URLSearchParams({
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
      current: "temperature_2m,weather_code",
      timezone: "auto",
    });

    return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  }, [coords.latitude, coords.longitude]);

  useEffect(() => {
    let isMounted = true;

    if (!("geolocation" in navigator)) {
      setLocationResolved(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (!isMounted) return;

        const nextLatitude = position.coords.latitude;
        const nextLongitude = position.coords.longitude;

        setCoords({
          latitude: nextLatitude,
          longitude: nextLongitude,
          isUsingFallback: false,
        });

        const resolvedCity = await reverseGeocode(nextLatitude, nextLongitude);

        if (!isMounted) return;
        setCityName(resolvedCity);
        setLocationResolved(true);
      },
      () => {
        if (!isMounted) return;

        setCoords({
          latitude: defaultLatitude,
          longitude: defaultLongitude,
          isUsingFallback: true,
        });

        setCityName(fallbackCityLabel);
        setLocationResolved(true);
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
  }, [defaultLatitude, defaultLongitude, fallbackCityLabel]);

  useEffect(() => {
    if (!locationResolved) return;

    let isMounted = true;

    async function loadWeather() {
      try {
        setHasError(false);

        const response = await fetch(endpoint, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Weather API failed: ${response.status}`);
        }

        const data = await response.json();
        const nextTemperature = data?.current?.temperature_2m;
        const nextWeatherCode = data?.current?.weather_code;
        const nextUnit = data?.current_units?.temperature_2m || "°C";

        if (!isMounted) return;

        setTemperature(
          typeof nextTemperature === "number"
            ? Math.round(nextTemperature)
            : null
        );

        setWeatherCode(
          typeof nextWeatherCode === "number" ? nextWeatherCode : null
        );

        setUnit(nextUnit);
      } catch (error) {
        console.error("Failed to load weather:", error);

        if (!isMounted) return;
        setHasError(true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadWeather();

    const intervalId = window.setInterval(loadWeather, refreshIntervalMs);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [endpoint, refreshIntervalMs, locationResolved]);

  const displayValue = !locationResolved
    ? "..."
    : isLoading
    ? "..."
    : hasError || temperature === null
    ? "--"
    : temperature;

  const weatherMeta =
    weatherCode !== null ? getWeatherMeta(weatherCode) : DEFAULT_WEATHER;

  const iconSrc =
    !locationResolved || hasError ? defaultIconSrc : weatherMeta.icon;

  const titleParts = [
    weatherMeta.label,
    showCity ? cityName : null,
    coords.isUsingFallback ? "افتراضي" : "حسب موقعك الحالي",
  ].filter(Boolean);

  return (
    <div
      className={`flex items-center gap-2 rounded-full px-3 py-1.5 ${className}`.trim()}
      title={titleParts.join(" - ")}
      aria-label={titleParts.join(" - ")}
    >
      <Image
        src={iconSrc}
        alt={weatherMeta.label}
        width={iconSize}
        height={iconSize}
        className="object-contain"
        priority={false}
      />

      <div className="flex items-center gap-1.5">
        <span className="text-base font-light tracking-tight">
          {displayValue}
          {locationResolved && !isLoading && !hasError && temperature !== null
            ? unit
            : "°"}
        </span>

        {showCity ? (
          <span className="text-sm font-light text-foreground/80">
            {cityName}
          </span>
        ) : null}

        {showLabel && !hasError ? (
          <span className="text-sm font-light text-foreground/70">
            {weatherMeta.label}
          </span>
        ) : null}
      </div>
    </div>
  );
}