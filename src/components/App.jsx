import { useCallback, useMemo, useState } from "react";
import PlayersGrid from "./PlayersGrid";
import SearchFilter from "./SearchFilter";
import TeamsFilter from "./TeamsFilter";
import PositionFilter from "./PositionFilter";
import Sorter from "./Sorter";
import Toggler from "./Toggler";
import Chip, { Field } from "./Chip";
import { getLogo } from "../lib/image";
import { filterPlayers, sortPlayers, toList } from "../lib/players";
import { flags, clubs, players } from "../data";

const allPlayers = toList(players);

const App = () => {
  const [search, setSearch] = useState("");
  const [team, setTeam] = useState(null);
  const [position, setPosition] = useState(null);
  const [sort, setSort] = useState("NAME");
  const [descending, setDescending] = useState(false);
  const [preference, setPreference] = useState(null);
  const [flipped, setFlipped] = useState(false);

  const visible = useMemo(
    () =>
      sortPlayers(
        filterPlayers(allPlayers, { search, team, position }),
        sort,
        descending,
      ),
    [search, team, position, sort, descending],
  );

  // Picking a team means "show me that kit": drop any fixed kit preference.
  const selectTeam = useCallback((id) => {
    setTeam(id);
    if (id) setPreference(null);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch("");
    setTeam(null);
    setPosition(null);
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-[100rem] flex-col">
      <header className="sticky top-0 z-40 border-b border-orange-200/60 bg-orange-50/80 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <h1 className="flex items-center gap-2 font-display text-xl text-orange-600 sm:text-2xl">
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt=""
              className="size-8"
            />
            Football Board
          </h1>
          <SearchFilter {...{ search, setSearch }} />
          <div className="ml-auto flex items-center gap-3">
            <p
              aria-live="polite"
              className="hidden text-lg font-semibold text-orange-900/60 sm:block"
            >
              {visible.length === allPlayers.length
                ? `${allPlayers.length} players`
                : `${visible.length} of ${allPlayers.length}`}
            </p>
            <Chip active={flipped} onClick={() => setFlipped(!flipped)}>
              Flip all
            </Chip>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-10 sm:px-6">
        <TeamsFilter {...{ clubs, flags, team, setTeam: selectTeam }} />

        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <Field label="Position">
            <PositionFilter {...{ position, setPosition }} />
          </Field>
          <Field label="Sort by">
            <Sorter {...{ sort, setSort, descending, setDescending }} />
          </Field>
          <Field label="Kit">
            <Toggler {...{ preference, setPreference }} />
          </Field>
          {team && (
            <Chip
              active
              aria-label={`Remove ${clubs[team].title} filter`}
              onClick={() => setTeam(null)}
              className="h-10 pr-4 pl-1.5 normal-case"
            >
              <img
                src={getLogo(team)}
                alt=""
                className="size-7 rounded-full bg-white object-contain p-1"
              />
              {clubs[team].title}
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </Chip>
          )}
        </div>

        <PlayersGrid
          players={visible}
          clubs={clubs}
          team={team}
          preference={preference}
          flipped={flipped}
          onReset={resetFilters}
        />
      </main>

      <p className="fixed right-3 bottom-3 z-50 rounded-full bg-orange-600 px-3 py-1 font-display text-sm text-white shadow-lg shadow-orange-900/30">
        I do not own any image
      </p>
    </div>
  );
};

export default App;
