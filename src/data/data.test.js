import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { clubs, flags, players } from ".";
import { positions } from "../lib/players";
import { patterns } from "../lib/kit";

const images = resolve(import.meta.dirname, "../../public/images");
const has = (path) => existsSync(resolve(images, path));
const validPositions = Object.entries(positions).flat(2);
const hex = /^#[0-9a-f]{6}$/i;

// Collects every problem so a failing test lists them all at once.
const problems = (check) =>
  Object.entries(check).flatMap(([id, item]) => item(id));

describe("players.json", () => {
  const each = (fn) =>
    problems(Object.fromEntries(Object.keys(players).map((id) => [id, fn])));

  it("has well-formed players", () => {
    expect(
      each((id) => {
        const p = players[id];
        const errors = [];
        if (!/^[a-z0-9]+$/.test(id)) errors.push(`${id}: bad id`);
        if (!p.name?.trim()) errors.push(`${id}: missing name`);
        if (/[\u200B-\u200F\u202A-\u202E]/.test(p.name))
          errors.push(`${id}: invisible chars`);
        if (!Number.isInteger(p.number)) errors.push(`${id}: bad number`);
        if (!validPositions.includes(p.position))
          errors.push(`${id}: bad position`);
        if (!p.clubs?.length) errors.push(`${id}: no clubs`);
        return errors;
      }),
    ).toEqual([]);
  });

  it("only references existing teams", () => {
    expect(
      each((id) => {
        const p = players[id];
        const refs = [p.nationalTeam, ...p.clubs, ...(p.last ? [p.last] : [])];
        const errors = refs
          .filter((t) => !clubs[t])
          .map((t) => `${id}: unknown team ${t}`);
        if (clubs[p.nationalTeam] && !clubs[p.nationalTeam].isNational)
          errors.push(`${id}: ${p.nationalTeam} is not a national team`);
        if (p.last && !p.clubs.includes(p.last))
          errors.push(`${id}: last ${p.last} not in clubs`);
        return errors;
      }),
    ).toEqual([]);
  });

  it("has a photo for every kit and a signature", () => {
    expect(
      each((id) => {
        const p = players[id];
        const kits = [
          p.nationalTeam,
          ...p.clubs,
          ...(p.retired ? ["retired"] : []),
        ];
        const errors = kits
          .filter((t) => !has(`players/${id}/${t}.png`))
          .map((t) => `${id}: missing photo ${t}`);
        if (p.signature !== false && !has(`signatures/${id}.png`))
          errors.push(`${id}: missing signature`);
        return errors;
      }),
    ).toEqual([]);
  });

  it("has no orphan photo folders", () => {
    expect(
      readdirSync(resolve(images, "players")).filter((dir) => !players[dir]),
    ).toEqual([]);
  });
});

describe("clubs.json", () => {
  it("has well-formed teams with logos and brands", () => {
    const errors = Object.entries(clubs).flatMap(([id, c]) => {
      const e = [];
      if (c.id !== id) e.push(`${id}: id mismatch`);
      if (!c.title) e.push(`${id}: missing title`);
      if (!hex.test(c.color1) || !hex.test(c.color2))
        e.push(`${id}: bad colors`);
      if (!has(`logos/${id}.png`)) e.push(`${id}: missing logo`);
      if (c.brand && !has(`brands/${c.brand}.svg`))
        e.push(`${id}: missing brand ${c.brand}`);
      if (!c.isNational && !flags[c.country])
        e.push(`${id}: no flag for ${c.country}`);
      if (c.pattern && !patterns.includes(c.pattern))
        e.push(`${id}: bad pattern ${c.pattern}`);
      return e;
    });

    expect(errors).toEqual([]);
  });

  it("has the retired kit assets", () => {
    expect(has("brands/adidasvintage.svg")).toBe(true);
  });
});
