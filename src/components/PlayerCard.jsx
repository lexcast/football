import { memo, useState } from "react";
import Tilt from "./Tilt";
import Card from "./Card";
import PlayerFront from "./PlayerFront";
import PlayerBack from "./PlayerBack";
import PlayerTeams from "./PlayerTeams";
import { RETIRED, rarity, retiredTeam } from "../lib/players";

const PlayerCard = ({ player, teamId, clubs, flipped }) => {
  // Each card can browse its own teams; a new global choice resets it.
  const [selectedTeam, setSelectedTeam] = useState(teamId);
  const [prevTeamId, setPrevTeamId] = useState(teamId);

  if (teamId !== prevTeamId) {
    setPrevTeamId(teamId);
    setSelectedTeam(teamId);
  }

  const national = clubs[player.nationalTeam];
  const team = selectedTeam === RETIRED ? retiredTeam : clubs[selectedTeam];
  // Retired cards show the national team crest.
  const crest = selectedTeam === RETIRED ? national : team;
  const name = player.name.replace(/\|/g, " ");
  const tier = rarity(player);

  return (
    <article aria-label={name} className="flex h-64">
      <Tilt className="group z-10 h-64 w-48 rounded-xl">
        <Card
          label={`Flip ${name} card`}
          flipped={flipped}
          rarity={tier}
          front={<PlayerFront {...{ player, team, crest, rarity: tier }} />}
          back={<PlayerBack {...{ player, team, crest }} />}
        />
      </Tilt>
      <PlayerTeams
        {...{ player, national, clubs, selectedTeam, setSelectedTeam }}
      />
    </article>
  );
};

export default memo(PlayerCard);
