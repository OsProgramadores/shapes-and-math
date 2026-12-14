/**
 * Color utility functions
 */

import { getTheme } from './theme.js';

/**
 * Converts HSL values to a 6-digit uppercase hex color string
 * @param {number} h - Hue (0-360)
 * @param {number} s - Saturation (0-100)
 * @param {number} l - Lightness (0-100)
 * @returns {string} Hex color (e.g., "#A1B2C3")
 */
const hslToHex = (h, s, l) => {
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    const color = light - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0').toUpperCase();
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};

/**
 * Generates a vibrant, theme-contrasting random hex color
 * @returns {string} Random hex color (e.g., "#A1B2C3")
 */
export const getRandomColor = () => {
  const isDark = getTheme() === 'dark';
  const hue = Math.floor(Math.random() * 360);
  const saturation = 68 + Math.floor(Math.random() * 24);
  const lightness = isDark
    ? 56 + Math.floor(Math.random() * 18)
    : 36 + Math.floor(Math.random() * 18);
  return hslToHex(hue, saturation, lightness);
};

// Alias for backward compatibility
export const get_random_color = getRandomColor;
