import { describe, expect, it } from "vitest";
import { patterns, patternShapes } from "./kit";

describe("kit patterns", () => {
  it("has shapes for every pattern, inside the 96×128 shirt", () => {
    for (const pattern of patterns) {
      const shapes = patternShapes[pattern];
      expect(shapes.length, pattern).toBeGreaterThan(0);

      for (const { type, ...shape } of shapes) {
        const points =
          type === "polygon"
            ? shape.points.split(" ").map((p) => p.split(",").map(Number))
            : [
                [shape.x, shape.y],
                [shape.x + shape.width, shape.y + shape.height],
              ];
        for (const [x, y] of points) {
          expect(x, pattern).toBeGreaterThanOrEqual(0);
          expect(x, pattern).toBeLessThanOrEqual(96);
          expect(y, pattern).toBeGreaterThanOrEqual(0);
          expect(y, pattern).toBeLessThanOrEqual(128);
        }
      }
    }
  });

  it("draws a checkerboard with alternating squares", () => {
    expect(patternShapes.checkered).toHaveLength(40);
  });
});
