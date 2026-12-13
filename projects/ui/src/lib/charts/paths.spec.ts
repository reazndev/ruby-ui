import { describe, expect, it } from 'vitest';
import { lineMarks } from './paths';

describe('Line and fill geometry', () => {
  it('uses the same stroke and end point for a sparkline and a chart', () => {
    const points = [[0, 9], [5, 2], [10, 4]] as const;
    const spark = lineMarks(points, 12);
    const chart = lineMarks(points, [[0, 12], [5, 11], [10, 10]]);
    expect(spark.line).toBe(chart.line);
    expect(spark.end).toEqual([10, 4]);
    expect(spark.area).toBe(spark.line + 'L10,12L0,12Z');
    expect(chart.area.startsWith(chart.line + 'L10,10C')).toBe(true);
    expect(chart.area.endsWith('0,12Z')).toBe(true);
  });

  it('leaves the fill empty until a second point arrives', () => {
    expect(lineMarks([], 32)).toEqual({ line: '', area: '', end: undefined });
    expect(lineMarks([[50, 29]], 32)).toEqual({ line: 'M50,29', area: '', end: [50, 29] });
  });
});
