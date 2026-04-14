export interface Location {
  id: string;
  allee: string;
  travee: string;
  etage: string;
  position: string;
  zone: string;
}

interface AlleeConfig {
  allee: number;
  label: string;
  count: number;
}

function addLocations(
  locs: Location[],
  allee: number,
  travees: string,
  etages: number,
  positions: number
) {
  for (const t of travees) {
    for (let e = 1; e <= etages; e++) {
      for (let p = 1; p <= positions; p++) {
        const al = allee.toString().padStart(2, "0");
        const et = e.toString().padStart(2, "0");
        const po = p.toString().padStart(2, "0");
        locs.push({
          id: `MEZ-${al}-${t}-${et}-${po}`,
          allee: al,
          travee: t,
          etage: et,
          position: po,
          zone: "MEZZANINE",
        });
      }
    }
  }
}

export const ALLEE_CONFIGS: AlleeConfig[] = [
  { allee: 1, label: "Allée 01 — Travées A-M, 5 étages", count: 195 },
  { allee: 2, label: "Allée 02 — Sections A-C / D / E-F", count: 86 },
  { allee: 3, label: "Allée 03 — Sections A-C / D / E-F", count: 86 },
  { allee: 4, label: "Allée 04 — Travées A-F, 4 étages", count: 72 },
  { allee: 5, label: "Allée 05 — Travées A-F, 4 étages", count: 72 },
  { allee: 6, label: "Allée 06 — Travées A-F, 4 étages", count: 72 },
  { allee: 7, label: "Allée 07 — Travées A-F, 4 étages", count: 72 },
  { allee: 8, label: "Allée 08 — Travées A-I, 4 étages", count: 108 },
];

export function generateLocations(allees?: number[]): Location[] {
  const locs: Location[] = [];
  const include = (a: number) => !allees || allees.length === 0 || allees.includes(a);

  if (include(1)) addLocations(locs, 1, "ABCDEFGHIJKLM", 5, 3);

  if (include(2)) {
    addLocations(locs, 2, "ABC", 4, 3);
    addLocations(locs, 2, "D", 5, 2);
    addLocations(locs, 2, "EF", 5, 4);
  }

  if (include(3)) {
    addLocations(locs, 3, "ABC", 4, 3);
    addLocations(locs, 3, "D", 5, 2);
    addLocations(locs, 3, "EF", 5, 4);
  }

  for (let a = 4; a <= 7; a++) {
    if (include(a)) addLocations(locs, a, "ABCDEF", 4, 3);
  }

  if (include(8)) addLocations(locs, 8, "ABCDEFGHI", 4, 3);

  return locs;
}

export function toCSV(locations: Location[]): string {
  const header = "ID,ALLEE,TRAVEE,ETAGE,POSITION,ZONE";
  const rows = locations.map(
    (l) => `${l.id},${l.allee},${l.travee},${l.etage},${l.position},${l.zone}`
  );
  return [header, ...rows].join("\n");
}

export function toNetSuiteCSV(locations: Location[]): string {
  const header = "Location Name,Location ID,Aisle,Bay,Level,Bin,Zone,Active";
  const rows = locations.map(
    (l) =>
      `${l.id},${l.id},${l.allee},${l.travee},${l.etage},${l.position},MEZZANINE,T`
  );
  return [header, ...rows].join("\n");
}
