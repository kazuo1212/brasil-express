export interface ChinaOrigin {
  city: string;
  hub: string;
}

export const CHINA_ORIGINS: ChinaOrigin[] = [
  { city: "Shanghai", hub: "Porto Internacional de Shanghai" },
  { city: "Shenzhen", hub: "Aeroporto Internacional de Shenzhen" },
  { city: "Guangzhou", hub: "Porto de Nansha (Guangzhou)" },
  { city: "Ningbo", hub: "Porto de Ningbo-Zhoushan" },
  { city: "Qingdao", hub: "Porto de Qingdao" },
  { city: "Tianjin", hub: "Porto de Tianjin" },
  { city: "Xiamen", hub: "Porto de Xiamen" },
  { city: "Dalian", hub: "Porto de Dalian" },
  { city: "Yiwu", hub: "Centro Logístico de Yiwu" },
  { city: "Chengdu", hub: "Aeroporto Internacional de Chengdu" },
];

export function pickRandomChinaOrigin(): ChinaOrigin {
  return CHINA_ORIGINS[Math.floor(Math.random() * CHINA_ORIGINS.length)];
}

const STATE_CAPITALS: Record<string, string> = {
  AC: "Rio Branco",
  AL: "Maceió",
  AP: "Macapá",
  AM: "Manaus",
  BA: "Salvador",
  CE: "Fortaleza",
  DF: "Brasília",
  ES: "Vitória",
  GO: "Goiânia",
  MA: "São Luís",
  MT: "Cuiabá",
  MS: "Campo Grande",
  MG: "Belo Horizonte",
  PA: "Belém",
  PB: "João Pessoa",
  PR: "Curitiba",
  PE: "Recife",
  PI: "Teresina",
  RJ: "Rio de Janeiro",
  RN: "Natal",
  RS: "Porto Alegre",
  RO: "Porto Velho",
  RR: "Boa Vista",
  SC: "Florianópolis",
  SP: "São Paulo",
  SE: "Aracaju",
  TO: "Palmas",
};

export function getWarehouseCity(state?: string | null, city?: string | null): string {
  if (state) {
    const normalized = state.trim().toUpperCase().slice(0, 2);
    if (STATE_CAPITALS[normalized]) return STATE_CAPITALS[normalized];
  }
  if (city?.trim()) return city.trim();
  return "São Paulo";
}
