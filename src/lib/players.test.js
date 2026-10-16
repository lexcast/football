import { describe, expect, it } from "vitest";
import {
  filterPlayers,
  groupTeams,
  lastName,
  nameParts,
  normalize,
  rarity,
  resolveTeam,
  RETIRED,
  sortPlayers,
  toList,
} from "./players";

const players = toList({
  zidane: {
    name: "Zinedine Zidane",
    number: 10,
    position: "AM",
    clubs: ["juventus", "realmadrid"],
    nationalTeam: "france",
    retired: true,
  },
  ibrahimovic: {
    name: "Zlatan Ibrahimović",
    number: 9,
    position: "CF",
    clubs: ["ajax", "milan", "galaxy"],
    last: "milan",
    nationalTeam: "sweden",
  },
  distefano: {
    name: "Alfredo Di|Stéfano",
    number: 9,
    position: "SS",
    clubs: ["riverplate", "realmadrid"],
    nationalTeam: "spain",
    retired: true,
  },
  casillas: {
    name: "Iker Casillas",
    number: 1,
    position: "GK",
    clubs: ["realmadrid", "porto"],
    nationalTeam: "spain",
  },
});

const ids = (list) => list.map((p) => p.id);

describe("names", () => {
  it("strips accents and lowercases", () => {
    expect(normalize("Ibrahimović")).toBe("ibrahimovic");
    expect(normalize("Ángel Di María")).toBe("angel di maria");
  });

  it("keeps words glued with | together", () => {
    expect(nameParts("Alfredo Di|Stéfano")).toEqual(["Alfredo", "Di Stéfano"]);
    expect(lastName("Marco van|Basten")).toBe("van Basten");
    expect(lastName("Ronaldo")).toBe("Ronaldo");
  });
});

describe("filterPlayers", () => {
  it("returns everyone without filters", () => {
    expect(filterPlayers(players)).toHaveLength(4);
  });

  it("searches by name ignoring accents and case", () => {
    expect(ids(filterPlayers(players, { search: "IBRAHIMOVIC" }))).toEqual([
      "ibrahimovic",
    ]);
    expect(ids(filterPlayers(players, { search: "stéfano" }))).toEqual([
      "distefano",
    ]);
  });

  it("searches names glued with |", () => {
    expect(ids(filterPlayers(players, { search: "di stefano" }))).toEqual([
      "distefano",
    ]);
  });

  it("searches by id with spaces removed", () => {
    expect(ids(filterPlayers(players, { search: "di ste fano" }))).toEqual([
      "distefano",
    ]);
  });

  it("searches by exact number", () => {
    expect(ids(filterPlayers(players, { search: "9" }))).toEqual([
      "ibrahimovic",
      "distefano",
    ]);
    expect(filterPlayers(players, { search: "99" })).toEqual([]);
  });

  it("ignores surrounding whitespace", () => {
    expect(ids(filterPlayers(players, { search: "  zidane " }))).toEqual([
      "zidane",
    ]);
  });

  it("filters by position group and by exact position", () => {
    expect(ids(filterPlayers(players, { position: "FW" }))).toEqual([
      "ibrahimovic",
      "distefano",
    ]);
    expect(ids(filterPlayers(players, { position: "SS" }))).toEqual([
      "distefano",
    ]);
    expect(ids(filterPlayers(players, { position: "GK" }))).toEqual([
      "casillas",
    ]);
  });

  it("filters by club or national team", () => {
    expect(ids(filterPlayers(players, { team: "realmadrid" }))).toEqual([
      "zidane",
      "distefano",
      "casillas",
    ]);
    expect(ids(filterPlayers(players, { team: "spain" }))).toEqual([
      "distefano",
      "casillas",
    ]);
  });

  it("combines filters", () => {
    expect(
      ids(filterPlayers(players, { team: "realmadrid", position: "MF" })),
    ).toEqual(["zidane"]);
  });
});

describe("sortPlayers", () => {
  it("sorts by last name, ignoring accents", () => {
    expect(ids(sortPlayers(players, "NAME"))).toEqual([
      "casillas",
      "distefano",
      "ibrahimovic",
      "zidane",
    ]);
  });

  it("reverses when descending", () => {
    expect(ids(sortPlayers(players, "NAME", true))).toEqual([
      "zidane",
      "ibrahimovic",
      "distefano",
      "casillas",
    ]);
  });

  it("sorts by number, breaking ties by name", () => {
    expect(ids(sortPlayers(players, "NUMBER"))).toEqual([
      "casillas",
      "distefano",
      "ibrahimovic",
      "zidane",
    ]);
  });

  it("sorts by position order (GK, DF, MF, FW)", () => {
    expect(ids(sortPlayers(players, "POSITION"))).toEqual([
      "casillas",
      "zidane",
      "ibrahimovic",
      "distefano",
    ]);
  });

  it("sorts by country, then name", () => {
    expect(ids(sortPlayers(players, "COUNTRY"))).toEqual([
      "zidane",
      "casillas",
      "distefano",
      "ibrahimovic",
    ]);
  });

  it("does not mutate its input", () => {
    const copy = [...players];
    sortPlayers(players, "NUMBER", true);
    expect(players).toEqual(copy);
  });
});

describe("resolveTeam", () => {
  const [zidane, ibra] = players;

  it("follows the team filter, else the national team", () => {
    expect(resolveTeam(zidane, null, "juventus")).toBe("juventus");
    expect(resolveTeam(zidane, null, null)).toBe("france");
  });

  it("applies kit preferences", () => {
    expect(resolveTeam(ibra, "NATIONAL", "milan")).toBe("sweden");
    expect(resolveTeam(ibra, "FIRST")).toBe("ajax");
    expect(resolveTeam(zidane, "LAST")).toBe("realmadrid");
  });

  it("uses the explicit last club over the final one", () => {
    expect(resolveTeam(ibra, "LAST")).toBe("milan");
    expect(resolveTeam(ibra, "NOW")).toBe("milan");
  });

  it("shows retired players as retired now", () => {
    expect(resolveTeam(zidane, "NOW")).toBe(RETIRED);
  });
});

describe("rarity", () => {
  it("ranks World Cup winners gold, Champions League winners silver", () => {
    expect(rarity({ worldCups: 1, championsLeagues: 4 })).toBe("gold");
    expect(rarity({ championsLeagues: 1 })).toBe("silver");
    expect(rarity({})).toBe("common");
  });
});

describe("groupTeams", () => {
  it("groups by country with national teams first, all sorted", () => {
    const groups = groupTeams({
      roma: { id: "roma", title: "Roma", country: "italy" },
      spain: { id: "spain", title: "Spain", isNational: true },
      milan: { id: "milan", title: "AC Milan", country: "italy" },
      boca: { id: "boca", title: "Boca", country: "argentina" },
      france: { id: "france", title: "France", isNational: true },
    });

    expect(groups.map(([country, teams]) => [country, ids(teams)])).toEqual([
      ["*national", ["france", "spain"]],
      ["argentina", ["boca"]],
      ["italy", ["milan", "roma"]],
    ]);
  });
});
