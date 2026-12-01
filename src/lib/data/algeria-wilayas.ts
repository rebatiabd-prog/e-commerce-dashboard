export interface WilayaData {
  id: number;
  code: string;
  name: string;
  homePriceInCents: number; // En centimes de Dinar (ex: 40000 = 400 DA)
  deskPriceInCents: number; // En centimes de Dinar (ex: 25000 = 250 DA)
}

/**
 * Référentiel des 58 Wilayas d'Algérie avec tarifs de livraison standardisés :
 * - Alger / Centre : 400 DA Domicile / 250 DA Stop Desk
 * - Côtiers / Nord / Métropoles (Oran, Constantine, etc.) : 600 DA Domicile / 350 DA Stop Desk
 * - Intérieur / Hauts-Plateaux : 700 DA Domicile / 450 DA Stop Desk
 * - Sud : 900 DA Domicile / 650 DA Stop Desk
 * - Grand Sud : 1 200 DA Domicile / 900 DA Stop Desk
 */
export const ALGERIA_WILAYAS: WilayaData[] = [
  { id: 1, code: "01", name: "Adrar", homePriceInCents: 95000, deskPriceInCents: 65000 },
  { id: 2, code: "02", name: "Chlef", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 3, code: "03", name: "Laghouat", homePriceInCents: 75000, deskPriceInCents: 50000 },
  { id: 4, code: "04", name: "Oum El Bouaghi", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 5, code: "05", name: "Batna", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 6, code: "06", name: "Béjaïa", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 7, code: "07", name: "Biskra", homePriceInCents: 75000, deskPriceInCents: 50000 },
  { id: 8, code: "08", name: "Béchar", homePriceInCents: 95000, deskPriceInCents: 65000 },
  { id: 9, code: "09", name: "Blida", homePriceInCents: 45000, deskPriceInCents: 30000 },
  { id: 10, code: "10", name: "Bouira", homePriceInCents: 50000, deskPriceInCents: 30000 },
  { id: 11, code: "11", name: "Tamanrasset", homePriceInCents: 120000, deskPriceInCents: 90000 },
  { id: 12, code: "12", name: "Tébessa", homePriceInCents: 70000, deskPriceInCents: 45000 },
  { id: 13, code: "13", name: "Tlemcen", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 14, code: "14", name: "Tiaret", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 15, code: "15", name: "Tizi Ouzou", homePriceInCents: 55000, deskPriceInCents: 35000 },
  { id: 16, code: "16", name: "Alger", homePriceInCents: 40000, deskPriceInCents: 25000 },
  { id: 17, code: "17", name: "Djelfa", homePriceInCents: 75000, deskPriceInCents: 50000 },
  { id: 18, code: "18", name: "Jijel", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 19, code: "19", name: "Sétif", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 20, code: "20", name: "Saïda", homePriceInCents: 70000, deskPriceInCents: 45000 },
  { id: 21, code: "21", name: "Skikda", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 22, code: "22", name: "Sidi Bel Abbès", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 23, code: "23", name: "Annaba", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 24, code: "24", name: "Guelma", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 25, code: "25", name: "Constantine", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 26, code: "26", name: "Médéa", homePriceInCents: 50000, deskPriceInCents: 30000 },
  { id: 27, code: "27", name: "Mostaganem", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 28, code: "28", name: "M'Sila", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 29, code: "29", name: "Mascara", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 30, code: "30", name: "Ouargla", homePriceInCents: 85000, deskPriceInCents: 60000 },
  { id: 31, code: "31", name: "Oran", homePriceInCents: 55000, deskPriceInCents: 35000 },
  { id: 32, code: "32", name: "El Bayadh", homePriceInCents: 80000, deskPriceInCents: 55000 },
  { id: 33, code: "33", name: "Illizi", homePriceInCents: 120000, deskPriceInCents: 90000 },
  { id: 34, code: "34", name: "Bordj Bou Arréridj", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 35, code: "35", name: "Boumerdès", homePriceInCents: 45000, deskPriceInCents: 30000 },
  { id: 36, code: "36", name: "El Tarf", homePriceInCents: 70000, deskPriceInCents: 45000 },
  { id: 37, code: "37", name: "Tindouf", homePriceInCents: 120000, deskPriceInCents: 90000 },
  { id: 38, code: "38", name: "Tissemsilt", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 39, code: "39", name: "El Oued", homePriceInCents: 80000, deskPriceInCents: 55000 },
  { id: 40, code: "40", name: "Khenchela", homePriceInCents: 70000, deskPriceInCents: 45000 },
  { id: 41, code: "41", name: "Souk Ahras", homePriceInCents: 70000, deskPriceInCents: 45000 },
  { id: 42, code: "42", name: "Tipaza", homePriceInCents: 45000, deskPriceInCents: 30000 },
  { id: 43, code: "43", name: "Mila", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 44, code: "44", name: "Aïn Defla", homePriceInCents: 55000, deskPriceInCents: 35000 },
  { id: 45, code: "45", name: "Naâma", homePriceInCents: 85000, deskPriceInCents: 60000 },
  { id: 46, code: "46", name: "Aïn Témouchent", homePriceInCents: 65000, deskPriceInCents: 40000 },
  { id: 47, code: "47", name: "Ghardaïa", homePriceInCents: 80000, deskPriceInCents: 55000 },
  { id: 48, code: "48", name: "Relizane", homePriceInCents: 60000, deskPriceInCents: 35000 },
  { id: 49, code: "49", name: "Timimoun", homePriceInCents: 100000, deskPriceInCents: 70000 },
  { id: 50, code: "50", name: "Bordj Badji Mokhtar", homePriceInCents: 130000, deskPriceInCents: 95000 },
  { id: 51, code: "51", name: "Ouled Djellal", homePriceInCents: 75000, deskPriceInCents: 50000 },
  { id: 52, code: "52", name: "Béni Abbès", homePriceInCents: 100000, deskPriceInCents: 70000 },
  { id: 53, code: "53", name: "In Salah", homePriceInCents: 120000, deskPriceInCents: 90000 },
  { id: 54, code: "54", name: "In Guezzam", homePriceInCents: 130000, deskPriceInCents: 95000 },
  { id: 55, code: "55", name: "Touggourt", homePriceInCents: 85000, deskPriceInCents: 60000 },
  { id: 56, code: "56", name: "Djanet", homePriceInCents: 120000, deskPriceInCents: 90000 },
  { id: 57, code: "57", name: "El M'Ghair", homePriceInCents: 80000, deskPriceInCents: 55000 },
  { id: 58, code: "58", name: "El Meniaa", homePriceInCents: 85000, deskPriceInCents: 60000 },
];
