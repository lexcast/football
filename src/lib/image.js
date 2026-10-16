const base = import.meta.env.BASE_URL;

export const getLogo = (teamId) => `${base}images/logos/${teamId}.png`;

export const getPlayer = (playerId, teamId) =>
  `${base}images/players/${playerId}/${teamId}.png`;

export const getSignature = (playerId) =>
  `${base}images/signatures/${playerId}.png`;

export const getBrand = (brandId) => `${base}images/brands/${brandId}.svg`;
