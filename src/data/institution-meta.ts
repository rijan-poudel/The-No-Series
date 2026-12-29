import type { BankEntry } from "./banks.ts";

export type InstitutionExtraMeta = {
  /** Official mobile banking app name confirmed from the institution/store. */
  mobileApp?: string;
  /** Whether the mobile app supports Fonepay QR payments. */
  fonepayQr?: boolean;
  /** Known cities/municipalities where this institution publishes service centers (used when absent from NCHL-IPS). */
  knownCities?: readonly string[];
  /** Approximate published branch/service-center count note from official site. */
  serviceCenterNote?: string;
  /** Regulator label (NRB for A/B/C, Department of Cooperatives / provincial registrar for Co-ops). */
  regulator?: string;
};

export const institutionMeta: Partial<
  Record<BankEntry["id"], InstitutionExtraMeta>
> = {
  // Class C Finance Companies
  "best-finance": {
    mobileApp: "Best Finance Mobile Banking",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "central-finance": {
    mobileApp: "Central Smart",
    knownCities: ["Lalitpur", "Kathmandu"],
    regulator: "NRB Class C",
  },
  "goodwill-finance": {
    mobileApp: "Goodwill Finance Smart",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "guheshwori-finance": {
    mobileApp: "Guheswori Smart",
    knownCities: ["Lalitpur", "Kathmandu"],
    regulator: "NRB Class C",
  },
  "gurkhas-finance": {
    mobileApp: "Gurkhas Smart",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "icfc-finance": {
    mobileApp: "ICFC Finance Smart",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "janaki-finance": {
    mobileApp: "Janaki Finance Mobile Banking",
    knownCities: ["Janakpur", "Dhanusha"],
    regulator: "NRB Class C",
  },
  "manjushree-finance": {
    mobileApp: "Manjushree BankXP",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "multipurpose-finance": {
    mobileApp: "Multipurpose Banksmart",
    knownCities: ["Janakpur", "Dhanusha"],
    regulator: "NRB Class C",
  },
  "nepal-finance": {
    mobileApp: "Nepal Finance Smart",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "pokhara-finance": {
    mobileApp: "Pokhara Finance Smart",
    knownCities: ["Pokhara", "Kaski", "Kathmandu"],
    regulator: "NRB Class C",
  },
  "progressive-finance": {
    mobileApp: "Progressive Smart",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "reliance-finance": {
    mobileApp: "Reliance Finance Smart",
    knownCities: ["Kathmandu"],
    regulator: "NRB Class C",
  },
  "samriddhi-finance": {
    mobileApp: "Samriddhi Mobile Banking",
    knownCities: ["Hetauda", "Makwanpur", "Kathmandu"],
    regulator: "NRB Class C",
  },
  "shree-finance": {
    mobileApp: "Shree Finance Smart",
    knownCities: [
      "Kathmandu",
      "Lalitpur",
      "Kawasoti",
      "Nawalpur",
      "Kapilvastu",
      "Salyan",
      "Rukum",
    ],
    regulator: "NRB Class C",
  },

  // Major Multi-City Cooperatives with Mobile Banking
  "kisan-coop": {
    mobileApp: "Kisan Smart",
    fonepayQr: true,
    knownCities: [
      "Lamki",
      "Tikapur",
      "Dhangadhi",
      "Attariya",
      "Bhajani",
      "Sukhad",
      "Kailali",
      "Kanchanpur",
      "Bhimdatta",
      "Doti",
      "Achham",
      "Baitadi",
      "Dadeldhura",
    ],
    serviceCenterNote: "40+ service centers across Sudurpashchim",
    regulator: "Department of Cooperatives",
  },
  "vyccu-coop": {
    mobileApp: "VYCCU Smart",
    knownCities: [
      "Gaindakot",
      "Kawasoti",
      "Devchuli",
      "Rajahar",
      "Madhyabindu",
      "Chormara",
      "Nawalpur",
      "Nawalparasi",
    ],
    serviceCenterNote: "Multiple service centers across Nawalpur",
    regulator: "Cooperative Registrar",
  },
  "sahara-coop": {
    mobileApp: "Sahara Smart",
    knownCities: [
      "Birtamod",
      "Damak",
      "Jhapa",
      "Biratnagar",
      "Morang",
      "Itahari",
      "Dharan",
      "Sunsari",
      "Ilam",
      "Panchthar",
      "Udayapur",
      "Siraha",
      "Saptari",
    ],
    serviceCenterNote: "80+ service centers across eastern Nepal",
    regulator: "Cooperative Registrar",
  },
  "nmc-coop": {
    mobileApp: "NMC Smart",
    fonepayQr: true,
    knownCities: [
      "Birtamod",
      "Damak",
      "Bhadrapur",
      "Jhapa",
      "Biratnagar",
      "Urlabari",
      "Morang",
      "Ilam",
    ],
    serviceCenterNote: "57+ service centers across Jhapa, Morang & Ilam",
    regulator: "Cooperative Registrar",
  },
  "bindhyabasini-coop": {
    mobileApp: "Bindabasini Smart",
    knownCities: [
      "Banepa",
      "Panauti",
      "Dhulikhel",
      "Kavre",
      "Kathmandu",
      "Bhaktapur",
      "Lalitpur",
    ],
    serviceCenterNote: "Kavrepalanchowk and Kathmandu Valley",
    regulator: "Cooperative Registrar",
  },
  "navajeevan-coop": {
    mobileApp: "Navajeevan Smart",
    knownCities: ["Dhangadhi", "Attariya", "Kailali", "Kanchanpur"],
    serviceCenterNote: "Sudurpashchim service centers",
    regulator: "Cooperative Registrar",
  },
  "mechi-coop": {
    mobileApp: "Mechi Smart Banking",
    knownCities: [
      "Damak",
      "Birtamod",
      "Jhapa",
      "Biratnagar",
      "Morang",
      "Ilam",
      "Itahari",
      "Sunsari",
    ],
    serviceCenterNote: "Eastern Nepal (Jhapa, Morang, Ilam, Sunsari)",
    regulator: "Cooperative Registrar",
  },
};
