import { getRandomColor, get_random_color } from '@/utils/color.js';
import { applyTheme } from '@/utils/theme.js';

const hexToAvgChannel = (hex) => {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return (r + g + b) / 3;
};

describe('Color Utilities', () => {
  it('exports get_random_color as an alias for getRandomColor', () => {
    expect(get_random_color).toBe(getRandomColor);
  });

  it('returns valid 6-digit uppercase hex colors in both dark and light themes', () => {
    applyTheme('dark', false);
    const darkSamples = Array.from({ length: 25 }, () => getRandomColor());
    darkSamples.forEach((c) => expect(c).toMatch(/^#[0-9A-F]{6}$/));

    applyTheme('light', false);
    const lightSamples = Array.from({ length: 25 }, () => getRandomColor());
    lightSamples.forEach((c) => expect(c).toMatch(/^#[0-9A-F]{6}$/));

    // Dark-theme colors should be brighter on average than light-theme colors for contrast
    const avgDark = darkSamples.reduce((sum, c) => sum + hexToAvgChannel(c), 0) / darkSamples.length;
    const avgLight = lightSamples.reduce((sum, c) => sum + hexToAvgChannel(c), 0) / lightSamples.length;
    expect(avgDark).toBeGreaterThan(avgLight);
  });
});
