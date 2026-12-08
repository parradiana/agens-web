import { bucketUrl } from '@/lib/assets';

export type Medal = 'gp' | 'gold' | 'silver' | 'bronze';
export type MedalCount = Partial<Record<Medal, number>>;

export const MEDAL_ORDER: Medal[] = ['gp', 'gold', 'silver', 'bronze'];

export interface AwardedCampaign {
  name: string;
  brand: string;
  medals: MedalCount;
}

export interface Festival {
  /** Clave de los textos en `HomePage.awards.festivals` */
  key: 'diente' | 'effie' | 'echo';
  /** Palabra que se muestra gigante */
  name: string;
  edition: string;
  /** Puesto en el ranking de agencias del festival, si lo hubo */
  ranking?: number;
  /** Portada de la campaña más premiada; sin portada el cuadro va en rojo */
  cover?: string;
  logo: string;
  logoBrand: string;
  /** Trofeo del festival dibujado en línea, si lo tenemos */
  icon?: string;
  campaigns: AwardedCampaign[];
}

/** Premios 2026, tal como los pasó la agencia. La primera campaña de cada festival es la destacada. */
export const FESTIVALS: Festival[] = [
  {
    key: 'diente',
    icon: '/awards/premio-diente.svg',
    name: 'Diente',
    edition: 'Diente 2026',
    ranking: 3,
    cover: bucketUrl('philco-re%40alfluencer/portada-premios-philco-re%40alfluencer.webp'),
    logo: bucketUrl('logos-clientes/client-philco.png'),
    logoBrand: 'Philco',
    campaigns: [
      { name: 'Re@lfluencers', brand: 'Philco', medals: { gp: 1, gold: 1, silver: 1 } },
      { name: 'El viaje de Macaya', brand: 'Cabify', medals: { gold: 3, silver: 1, bronze: 2 } },
      { name: 'Un aire bajo el brazo', brand: 'Philco', medals: { gold: 1 } },
      { name: 'Las 4 puertas hacia el orden interior', brand: 'Philco', medals: { silver: 1, bronze: 2 } },
      { name: 'Vista a un descuento', brand: 'LG', medals: { silver: 1, bronze: 1 } },
      { name: 'Cámbiame', brand: 'Oral-B', medals: { silver: 1 } },
      { name: 'Sopa y pasta', brand: 'Pampers', medals: { bronze: 1 } },
    ],
  },
  {
    key: 'effie',
    icon: '/awards/premio-effie.svg',
    name: 'Effie',
    edition: 'Effie Argentina 2026',
    cover: bucketUrl('philco-heladera/portada-philco-heladera.webp'),
    logo: bucketUrl('logos-clientes/client-philco.png'),
    logoBrand: 'Philco',
    campaigns: [
      { name: 'Las 4 puertas hacia el orden interior', brand: 'Philco', medals: { gold: 1 } },
      { name: 'Winter Victims', brand: 'Philco', medals: { silver: 1 } },
      { name: 'El viaje de Macaya', brand: 'Cabify', medals: { bronze: 1 } },
    ],
  },
  {
    key: 'echo',
    icon: '/awards/premio-echo.svg',
    name: 'Echo',
    edition: 'ECHO Awards LATAM',
    cover: bucketUrl('cabify-macaya/portada-cabify-macaya.webp'),
    logo: bucketUrl('logos-clientes/client-cabify.png'),
    logoBrand: 'Cabify',
    campaigns: [{ name: 'El viaje de Macaya', brand: 'Cabify', medals: { gold: 1, silver: 1 } }],
  },
];

export function festivalTotals(festival: Festival): MedalCount {
  const totals: MedalCount = {};
  festival.campaigns.forEach((campaign) => {
    MEDAL_ORDER.forEach((medal) => {
      const count = campaign.medals[medal];
      if (count) {
        totals[medal] = (totals[medal] ?? 0) + count;
      }
    });
  });
  return totals;
}

export function countMedals(medals: MedalCount): number {
  return MEDAL_ORDER.reduce((sum, medal) => sum + (medals[medal] ?? 0), 0);
}
