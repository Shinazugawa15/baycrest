import React from 'react';
import { normalizeWeather } from '../game/engine';
import { WeatherType } from '../game/types';

interface WeatherOverlayProps {
  weather: WeatherType;
  isOutdoor?: boolean;
  variant?: 'map' | 'scene';
}

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({
  weather,
  isOutdoor = false,
  variant = 'scene',
}) => {
  const activeWeather = normalizeWeather(weather);

  if (activeWeather === 'sunny') {
    return (
      <div
        aria-hidden="true"
        data-weather-effect="sunny"
        className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-500"
      >
        {/* Golden sunbeam glow from upper-right sky */}
        <div
          className="anim-weather-sun absolute -top-16 -right-12 w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full"
          style={{
            background:
              'radial-gradient(circle at center, rgba(253, 224, 71, 0.34) 0%, rgba(251, 191, 36, 0.14) 42%, rgba(251, 191, 36, 0) 74%)',
          }}
        />
        {/* Subtle warm diagonal light ray across outdoor & map vistas */}
        {(isOutdoor || variant === 'map') && (
          <div
            className="absolute inset-0 opacity-45"
            style={{
              background:
                'linear-gradient(125deg, rgba(254, 240, 138, 0.16) 0%, rgba(254, 243, 199, 0.04) 36%, transparent 64%)',
            }}
          />
        )}
      </div>
    );
  }

  if (activeWeather === 'cloudy') {
    return (
      <div
        aria-hidden="true"
        data-weather-effect="cloudy"
        className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-500"
      >
        {/* Cool overcast sky wash */}
        {/* Use explicit RGBA here: WebViews with color-mix compositing bugs can
            turn Tailwind's translucent color utility into a fully opaque wash. */}
        <div
          className="absolute inset-0"
          style={{ backgroundColor: 'rgba(30, 41, 59, 0.2)' }}
        />
        {/* Drifting upper cloud veil */}
        <div
          className="anim-weather-cloud absolute -top-8 -left-16 right-[-16%] h-2/5 opacity-80"
          style={{
            background:
              'radial-gradient(ellipse 40% 60% at 22% 28%, rgba(203, 213, 225, 0.34), transparent 72%), radial-gradient(ellipse 45% 58% at 62% 20%, rgba(148, 163, 184, 0.3), transparent 74%), radial-gradient(ellipse 35% 50% at 88% 35%, rgba(226, 232, 240, 0.24), transparent 70%)',
          }}
        />
        {(isOutdoor || variant === 'map') && (
          <div
            className="anim-weather-cloud-slow absolute top-[14%] -left-12 right-[-12%] h-1/3 opacity-60"
            style={{
              background:
                'radial-gradient(ellipse 42% 55% at 38% 45%, rgba(148, 163, 184, 0.24), transparent 72%), radial-gradient(ellipse 38% 52% at 78% 40%, rgba(203, 213, 225, 0.2), transparent 70%)',
            }}
          />
        )}
      </div>
    );
  }

  // activeWeather === 'rainy'
  // Keep rain outdoors; indoor scenes can mention the storm in their copy
  // without carrying the visual weather effect inside.
  if (!isOutdoor && variant === 'scene') {
    return null;
  }

  const showFullRain = isOutdoor || variant === 'map';

  return (
    <div
      aria-hidden="true"
      data-weather-effect="rainy"
      className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-500"
    >
      {/* Cool rainy storm tint */}
      <div className="absolute inset-0 bg-sky-950/24" />
      {showFullRain ? (
        <>
          <div className="weather-rain-layer-far absolute inset-0 opacity-75" />
          <div className="weather-rain-layer absolute inset-0 opacity-85" />
          {/* Soft ground/harbor mist at bottom */}
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-slate-900/45 via-sky-950/15 to-transparent" />
        </>
      ) : (
        <>
          {/* Indoor cozy contrast: rain streaks visible near edges/windows without obscuring indoor characters */}
          <div className="weather-rain-layer-far absolute inset-0 opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/25 via-transparent to-amber-950/15" />
        </>
      )}
    </div>
  );
};
