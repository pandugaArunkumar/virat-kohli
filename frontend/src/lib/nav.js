export const NAV = [
  { group: "The Legend", accent: "Who he is", items: [
    { to: "/", label: "Home" }, { to: "/biography", label: "Biography" }, { to: "/fitness", label: "Fitness & Mindset" },
    { to: "/jerseys", label: "Jerseys & No. 18" }, { to: "/gallery", label: "Gallery" }, { to: "/videos", label: "Videos" } ] },
  { group: "Career", accent: "Every format", items: [
    { to: "/career", label: "Career Overview" }, { to: "/test", label: "Test" }, { to: "/odi", label: "ODI" }, { to: "/t20i", label: "T20I" },
    { to: "/domestic", label: "Domestic" }, { to: "/captaincy", label: "Captaincy" }, { to: "/matches", label: "Match Archive" } ] },
  { group: "Milestones", accent: "The numbers", items: [
    { to: "/centuries", label: "Centuries" }, { to: "/half-centuries", label: "Half-Centuries" }, { to: "/records", label: "Records" },
    { to: "/awards", label: "Awards" }, { to: "/partnerships", label: "Partnerships" }, { to: "/stats-lab", label: "Statistics Lab" } ] },
  { group: "Tournaments", accent: "The big stage", items: [
    { to: "/world-cups", label: "World Cups" }, { to: "/asia-cup", label: "Asia Cup" }, { to: "/icc-events", label: "ICC Events" } ] },
  { group: "Moments", accent: "Cinema", items: [
    { to: "/iconic", label: "Iconic Innings" }, { to: "/pakistan-2022", label: "Pakistan 2022" }, { to: "/chase-master", label: "Chase Master" }, { to: "/rivalries", label: "Rivalries" } ] },
  { group: "IPL & RCB", accent: "Red. Black. Gold.", items: [
    { to: "/ipl", label: "IPL Career" }, { to: "/rcb", label: "RCB Legacy" }, { to: "/rcb/season/2016", label: "The 2016 Season" },
    { to: "/rcb/season/2025", label: "2025: First Title" }, { to: "/rcb/season/2026", label: "2026: Back-to-Back" } ] },
  { group: "Fan Zone", accent: "Play", items: [ { to: "/quiz", label: "Quiz & Trivia" }, { to: "/profile", label: "My Fan Profile" } ] },
];
export const ALL_PAGES = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));
export const labelFor = (path) => ALL_PAGES.find((p) => p.to === path)?.label;
export const groupFor = (path) => ALL_PAGES.find((p) => p.to === path)?.group;
