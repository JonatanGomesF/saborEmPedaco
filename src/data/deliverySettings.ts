export type DeliveryRule = {
  id: number;
  minKm: number;
  maxKm: number | null;
  fee: number;
  label: string;
};

export type DeliverySettings = {
  baseFee: number;
  freeDistanceKm: number;
  storeAddress: string;
  storeCep?: string;
  rules: DeliveryRule[];
};

const DEFAULT_SETTINGS: DeliverySettings = {
  baseFee: 0,
  freeDistanceKm: 1,
  storeAddress: "R. Cecília M. de Mattos, 819-881 - Jardim Sao Jose, Itu - SP",
  storeCep: "13301440",
  rules: [
    { id: 1, minKm: 1, maxKm: 1, fee: 3, label: "Até 1km" },
    { id: 2, minKm: 2, maxKm: 3, fee: 5, label: "Até 3km" },
    { id: 3, minKm: 4, maxKm: 5, fee: 7, label: "Até 5km" },
    { id: 4, minKm: 6, maxKm: 8, fee: 10, label: "Até 8km" },
    { id: 5, minKm: 9, maxKm: null, fee: 14, label: "Acima de 8km" },
  ],
};

export function getDefaultDeliverySettings(): DeliverySettings {
  return structuredClone(DEFAULT_SETTINGS);
}

function getRoundedDistanceKm(distanceKm: number): number {
  return Math.max(0, Math.ceil(distanceKm));
}

export function calculateDeliveryFee(distanceKm: number, settings: DeliverySettings) {
  if (distanceKm <= settings.freeDistanceKm) return settings.baseFee;

  const roundedDistance = getRoundedDistanceKm(distanceKm);
  const matchingRule = settings.rules.find((rule) => {
    if (rule.maxKm === null) return roundedDistance >= rule.minKm;
    return roundedDistance >= rule.minKm && roundedDistance <= rule.maxKm;
  });

  return matchingRule?.fee ?? settings.rules.at(-1)?.fee ?? settings.baseFee;
}
