export async function getNatsSchedule() {
  const today = new Date();

  const lastWeek = new Date();
  lastWeek.setDate(today.getDate() - 7);

  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);

  const formatDate = (date: Date) =>
    date.toISOString().split("T")[0];

  const url =
    `https://statsapi.mlb.com/api/v1/schedule` +
    `?sportId=1` +
    `&teamId=120` +
    `&startDate=${formatDate(lastWeek)}` +
    `&endDate=${formatDate(nextWeek)}` +
    `&hydrate=probablePitcher`;

  const res = await fetch(url, { cache: "no-store" });
  const data = await res.json();

  return data.dates || [];
}
export async function getStandings() {
  const url =
    "https://statsapi.mlb.com/api/v1/standings?leagueId=104&season=2026&standingsTypes=regularSeason";

  const res = await fetch(url, { cache: "no-store" });
  const data = await res.json();

  return data.records || [];
}

