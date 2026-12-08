import { collator } from "../utils/text.js";

function membersOf(podium) {
  if (!podium.members) return [];
  return podium.members
    .split("\n")
    .map((name) => name.trim())
    .filter(Boolean);
}

export function podiumView(podium) {
  return {
    id: podium.id,
    modality: podium.modality,
    position: podium.position,
    campusId: podium.campusId,
    campus: podium.campus ? podium.campus.name : "Campus removido",
    members: membersOf(podium),
  };
}

export function podiumGroups(podiums) {
  const groups = new Map();
  for (const podium of podiums) {
    let group = groups.get(podium.modalityKey);
    if (!group) {
      group = { modality: podium.modality, places: [] };
      groups.set(podium.modalityKey, group);
    }
    group.places.push({
      position: podium.position,
      campusId: podium.campusId,
      campus: podium.campus ? podium.campus.name : "Campus removido",
      members: membersOf(podium),
    });
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      places: group.places.sort((a, b) => a.position - b.position),
    }))
    .sort((a, b) => collator.compare(a.modality, b.modality));
}