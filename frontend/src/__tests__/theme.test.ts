jest.mock('react-native', () => ({
  Platform: { OS: 'ios', select: (obj: Record<string, unknown>) => obj.ios ?? obj.default ?? {} },
}));
const { colors, spacing, typography, radius } = require('../theme');

describe('theme', () => {
  it('define colores principales', () => {
    expect(colors.primary).toBeDefined();
    expect(colors.accent).toBeDefined();
    expect(colors.background).toBeDefined();
    expect(colors.surface).toBeDefined();
    expect(colors.text).toBeDefined();
  });

  it('primary y accent son strings hex', () => {
    expect(colors.primary).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(colors.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it('define espaciado numérico', () => {
    expect(typeof spacing.xs).toBe('number');
    expect(typeof spacing.lg).toBe('number');
    expect(spacing.lg).toBeGreaterThan(spacing.xs);
  });

  it('define tipografía con fontSize y fontWeight', () => {
    expect(typography.h1).toBeDefined();
    expect(typography.body).toBeDefined();
    expect(typography.button).toBeDefined();
  });

  it('define radius', () => {
    expect(typeof radius.md).toBe('number');
    expect(radius.md).toBeGreaterThan(0);
  });
});
