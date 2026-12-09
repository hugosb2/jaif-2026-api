// Pódio (do placar ou informado à mão) de uma modalidade.
export function podiumView(podium) {
  return {
    id: podium.id,
    sport: podium.sport,
    name: podium.name,
    position: podium.position,
    campusId: podium.campusId,
    student: podium.student,
    members: podium.members,
    source: podium.source,
  };
}

// Nomes das equipes: o pódio vem do placar, mas quem são os atletas/integrantes
// é sempre informado pela organização no painel.
function teamOf(podium) {
  const text = podium.members;
  if (!text) return [];
  const list = [];
  for (const line of String(text).split("\n")) {
    const name = line.trim();
    if (name.length > 0) list.push(name);
  }
  return list;
}

export function podiumMembers(podiums) {
  const byKey = {};
  for (const podium of podiums) {
    const team = teamOf(podium);
    if (team.length === 0) continue;
    const key = String(podium.modalityKey || "");
    if (!byKey[key]) byKey[key] = {};
    byKey[key][String(podium.campusId)] = team;
  }
  return byKey;
}

function groupFor(groups, label, source) {
  const found = groups[label];
  if (found) return found;
  const created = { label, source, places: [] };
  groups[label] = created;
  return created;
}

// Junta os pódios por modalidade: 1º, 2º e 3º lugar no mesmo grupo.
export function podiumGroups(podiums, manualMembers = {}) {
  const groups = {};
  for (const podium of podiums) {
    const label = String(podium.sport || podium.name || "");
    const group = groupFor(groups, label, podium.source);
    for (const place of podium.places) {
      group.places.push({
        position: place.position,
        campusId: place.campusId ?? null,
        campus: place.campus,
        members: place.members || [],
      });
    }
  }
  for (const label of Object.keys(groups)) {
    const group = groups[label];
    const perCampus = manualMembers[label] || manualMembers[label.toLocaleLowerCase("pt-BR")];
    if (!perCampus) continue;
    for (const place of group.places) {
      if (place.members.length > 0 || place.campusId === null) continue;
      const team = perCampus[String(place.campusId)];
      if (team) place.members = team;
    }
  }
  const list = Object.keys(groups).map((label) => groups[label]);
  list.sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  for (const group of list) group.places.sort((a, b) => a.position - b.position);
  return list;
}