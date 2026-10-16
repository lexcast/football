export const patterns = [
  "stripes",
  "hoops",
  "halves",
  "sash",
  "band",
  "centerband",
  "diagonal",
  "checkered",
];

// Patterns as seen on the back of the shirt (front-only designs, like a chest V, are left out).
// Shapes drawn in the accent color over the main color, in a 96×128 box (the card's 3:4).
const range = (n) => Array.from({ length: n }, (_, i) => i);

export const patternShapes = {
  stripes: range(4).map((i) => ({
    type: "rect",
    x: 6 + i * 24,
    y: 0,
    width: 12,
    height: 128,
  })),
  hoops: range(5).map((i) => ({
    type: "rect",
    x: 0,
    y: 8 + i * 24,
    width: 96,
    height: 12,
  })),
  halves: [{ type: "rect", x: 48, y: 0, width: 48, height: 128 }],
  sash: [{ type: "polygon", points: "0,14 0,36 96,120 96,98" }],
  band: [{ type: "rect", x: 0, y: 46, width: 96, height: 18 }],
  centerband: [{ type: "rect", x: 34, y: 0, width: 28, height: 128 }],
  diagonal: [{ type: "polygon", points: "96,0 96,128 0,128" }],
  checkered: range(8 * 10)
    .filter((i) => (Math.floor(i / 8) + (i % 8)) % 2 === 0)
    .map((i) => ({
      type: "rect",
      x: (i % 8) * 12,
      y: Math.floor(i / 8) * 12.8,
      width: 12,
      height: 12.8,
    })),
};
