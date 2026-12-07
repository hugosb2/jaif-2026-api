function iso(value) {
  return value instanceof Date ? value.toISOString() : value;
}

export function publicCampus(campus) {
  return { id: campus.id, name: campus.name, status: campus.status };
}

export function adminCampus(campus) {
  return {
    id: campus.id,
    name: campus.name,
    status: campus.status,
    standing: {
      gold: campus.gold,
      silver: campus.silver,
      bronze: campus.bronze,
    },
    createdAt: iso(campus.createdAt),
    updatedAt: iso(campus.updatedAt),
  };
}

export function standingView(campus) {
  return {
    campusId: campus.id,
    campus: campus.name,
    gold: campus.gold,
    silver: campus.silver,
    bronze: campus.bronze,
    total: campus.gold + campus.silver + campus.bronze,
  };
}

export function standingDetail(campus) {
  return {
    gold: campus.gold,
    silver: campus.silver,
    bronze: campus.bronze,
    campusId: campus.id,
    campus: campus.name,
  };
}