export const positions = {
  GK: [],
  DF: ["SW", "RWB", "LWB", "RB", "LB", "CB"],
  MF: ["DM", "RW", "LW", "RM", "LM", "CM", "AM"],
  FW: ["CF", "RF", "LF", "SS", "ST"],
};

export const sorts = ["NAME", "NUMBER", "POSITION", "COUNTRY"];

export const preferences = ["NATIONAL", "FIRST", "LAST", "NOW"];

export const RETIRED = "RETIRED";

export const retiredTeam = {
  id: "retired",
  title: "Retired",
  brand: "adidasvintage",
  color1: "#FFFFFF",
  color2: "#1A202C",
};

const positionOrder = Object.entries(positions).flatMap(([group, subs]) => [
  group,
  ...subs,
]);

/** Lowercase and strip accents/diacritics: "Ibrahimović" -> "ibrahimovic". */
export const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Name parts are separated by spaces; "|" glues words into one part ("Di|Stéfano"). */
export const nameParts = (name) =>
  name.split(" ").map((part) => part.replace(/\|/g, " "));

export const lastName = (name) => nameParts(name).at(-1);

/** Turns the players map into a list, each player carrying its own id. */
export const toList = (players) =>
  Object.entries(players).map(([id, player]) => ({ ...player, id }));

const matchesPosition = (player, position) =>
  !position ||
  player.position === position ||
  positions[position]?.includes(player.position);

const matchesTeam = (player, team) =>
  !team || player.nationalTeam === team || player.clubs.includes(team);

const matchesSearch = (player, search) => {
  const query = normalize(search.trim());
  if (!query) return true;

  return (
    player.id.includes(query.replace(/\s+/g, "")) ||
    normalize(player.name.replace(/\|/g, " ")).includes(query) ||
    String(player.number) === query
  );
};

const compareText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const sortKeys = {
  NAME: () => 0,
  NUMBER: (player) => player.number,
  POSITION: (player) => positionOrder.indexOf(player.position),
  COUNTRY: (player) => player.nationalTeam,
};

const byLastName = (a, b) =>
  compareText(normalize(lastName(a.name)), normalize(lastName(b.name))) ||
  compareText(a.id, b.id);

export const filterPlayers = (list, { search = "", team, position } = {}) =>
  list.filter(
    (player) =>
      matchesPosition(player, position) &&
      matchesTeam(player, team) &&
      matchesSearch(player, search),
  );

export const sortPlayers = (list, sort = "NAME", descending = false) => {
  const key = sortKeys[sort] ?? sortKeys.NAME;
  const sorted = [...list].sort(
    (a, b) => compareText(key(a), key(b)) || byLastName(a, b),
  );

  return descending ? sorted.reverse() : sorted;
};

/** Card tier by trophies: World Cup winners are gold, Champions League winners silver. */
export const rarity = (player) =>
  player.worldCups > 0
    ? "gold"
    : player.championsLeagues > 0
      ? "silver"
      : "common";

export const lastClub = (player) => player.last ?? player.clubs.at(-1);

/** Which team's kit a card shows, given the global kit preference and team filter. */
export const resolveTeam = (player, preference, team) => {
  switch (preference) {
    case "NATIONAL":
      return player.nationalTeam;
    case "FIRST":
      return player.clubs[0];
    case "LAST":
      return lastClub(player);
    case "NOW":
      return player.retired ? RETIRED : lastClub(player);
    default:
      return team ?? player.nationalTeam;
  }
};

/** Groups clubs by country (national teams first), both sorted alphabetically. */
export const groupTeams = (clubs) => {
  const groups = new Map();

  for (const club of Object.values(clubs)) {
    const key = club.isNational ? "*national" : club.country;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(club);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => compareText(a, b))
    .map(([country, teams]) => [
      country,
      teams.sort((a, b) => compareText(normalize(a.title), normalize(b.title))),
    ]);
};
