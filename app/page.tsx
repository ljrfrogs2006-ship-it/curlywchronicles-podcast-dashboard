import { getNatsSchedule, getStandings } from "./lib/mlb";

export default async function Home() {
  const dates = await getNatsSchedule();
  const standingsData = await getStandings();

console.log("MLB STANDINGS RAW:");
console.dir(standingsData, { depth: null });

const standings = standingsData?.records ?? [];

const nlEast = standings.find(
  (r: any) => r.division?.name?.includes("East")
);

const wildCard = standings.find(
  (r: any) => r.standingsType === "wildCard"
);
  const now = new Date();

  const pastGames: any[] = [];
  const futureGames: any[] = [];

  dates.forEach((date: any) => {
    date.games.forEach((game: any) => {
      const gameDate = new Date(game.gameDate);

      if (gameDate < now) {
        pastGames.push(game);
      } else {
        futureGames.push(game);
      }
    });
  });

  return (
    <main className="min-h-screen bg-black text-white p-8">
      <h1 className="text-4xl font-bold mb-2">
        🎙️ Nationals Podcast Dashboard
      </h1>

      <p className="text-gray-400 mb-8">
        Last 7 days + next 7 days (with live game indicators)
      </p>

      <div className="grid md:grid-cols-2 gap-6">

        {/* PAST GAMES */}
        <div className="bg-gray-900 p-4 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">
            Last 7 Days
          </h2>

          {pastGames.length === 0 && (
            <p className="text-gray-400">No recent games</p>
          )}

          {pastGames.slice(-10).reverse().map((game: any) => {
            const isFinal = game.status?.detailedState === "Final";

            const awayScore = game.teams.away.score ?? 0;
            const homeScore = game.teams.home.score ?? 0;

            const natsIsAway = game.teams.away.team.id === 120;

            const natsScore = natsIsAway ? awayScore : homeScore;
            const oppScore = natsIsAway ? homeScore : awayScore;

            const won = isFinal && natsScore > oppScore;
            const lost = isFinal && natsScore < oppScore;

            return (
              <div
                key={game.gamePk}
                className={`border-b border-gray-700 py-3 ${
                  won
                    ? "text-green-400"
                    : lost
                    ? "text-red-400"
                    : ""
                }`}
              >
                <div className="font-medium flex items-center gap-2">
                  {game.status?.detailedState !== "Final" && (
                    <span className="text-yellow-400">●</span>
                  )}

                  {game.teams.away.team.name} @{" "}
                  {game.teams.home.team.name}
                </div>

                <div className="text-sm">
                  {awayScore} - {homeScore}
                </div>

                <div className="text-xs text-gray-500">
                  {game.status?.detailedState}
                </div>
              </div>
            );
          })}
        </div>

        {/* FUTURE GAMES */}
        <div className="bg-gray-900 p-4 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">
            Upcoming Week
          </h2>

          {futureGames.length === 0 && (
            <p className="text-gray-400">No upcoming games</p>
          )}

          {futureGames.map((game: any) => (
            <div
              key={game.gamePk}
              className="border-b border-gray-700 py-3"
            >
              <div className="font-medium">
                {game.teams.away.team.name} @{" "}
                {game.teams.home.team.name}
              </div>

              <div className="text-gray-400 text-sm mt-1">
                {game.teams?.away?.probablePitcher?.fullName ?? "TBD"}{" "}
                vs{" "}
                {game.teams?.home?.probablePitcher?.fullName ?? "TBD"}
              </div>

              <div className="text-gray-500 text-xs mt-1">
                {new Date(game.gameDate).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

      </div>

{/* STANDINGS */}
<div className="mt-8 grid md:grid-cols-2 gap-6">

  {/* NL EAST */}
<div className="bg-gray-900 p-4 rounded-lg">
  <h2 className="text-2xl font-bold mb-4">NL East</h2>

  {standingsData
    ?.filter((s: any) =>
      s.standingsType === "regularSeason" &&
      s.division?.id === 204
    )
    ?.flatMap((s: any) => s.teamRecords || [])
    ?.sort((a: any, b: any) =>
      Number(a.divisionRank) - Number(b.divisionRank)
    )
    ?.map((team: any) => (
      <div
        key={team.team.id}
        className={`flex justify-between border-b border-gray-700 py-2 ${
          team.team.id === 120 ? "text-blue-400 font-bold" : ""
        }`}
      >
        <span>{team.team.name}</span>

        <div className="text-right">
          <div className="text-gray-300">
            {team.wins}-{team.losses}
          </div>

          <div className="text-xs text-gray-500">
            GB: {team.divisionGamesBack}
          </div>
        </div>
      </div>
    ))}
</div>

  {/* NL WILD CARD */}
  <div className="bg-gray-900 p-4 rounded-lg">
    <h2 className="text-2xl font-bold mb-4">NL Wild Card</h2>

    {standingsData
      ?.flatMap((s: any) => s.teamRecords || [])
      ?.filter((team: any) => team.wildCardRank)
      ?.sort((a: any, b: any) =>
        Number(a.wildCardRank) - Number(b.wildCardRank)
      )
      ?.slice(0, 6)
      ?.map((team: any) => (
        <div
          key={team.team.id}
          className={`flex justify-between border-b border-gray-700 py-2 ${
            team.team.id === 120 ? "text-blue-400 font-bold" : ""
          }`}
        >
          <span>{team.team.name}</span>

          <div className="text-right">
            <div className="text-gray-300">
              {team.wins}-{team.losses}
            </div>

            <div className="text-xs text-gray-500">
              WC GB: {team.wildCardGamesBack}
            </div>
          </div>
        </div>
      ))}
  </div>

</div>

</main>
);
}






