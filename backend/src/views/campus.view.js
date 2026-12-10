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

// Quadro de medalhas público: montado a partir dos resultados calculados pelo placar.
export function standingView(row, campusId = null) {
  return {
    campusId,
    campus: row.campus,
    gold: row.gold,
    silver: row.silver,
    bronze: row.bronze,
    total: row.gold + row.silver + row.bronze,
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
