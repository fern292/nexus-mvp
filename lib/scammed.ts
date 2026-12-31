import { ALL_PERMISSIONS } from "@/lib/permissions-page";

export const SCAMMED = "/market/scammed";

/** The last day someone opened each of the official pages below. */
export const REPORTS_CHECKED = "2026-12-31";

export interface WhatHappened {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  /** What to do about it, the most urgent first. */
  steps: string[];
  link?: { href: string; label: string };
}

/** In the order in which they can't wait. */
export const HAPPENED: WhatHappened[] = [
  {
    id: "words",
    text: "Someone has my recovery phrase or secret key",
    steps: [
      "Make a new wallet with a new phrase, on another device if you can, and send everything that is left there now. The most valuable coins go first.",
      "Never use the old wallet again. A new password doesn't help, as the phrase opens it anywhere.",
    ],
  },
  {
    id: "approved",
    text: "I connected my wallet to a website, or approved something there",
    steps: [
      "Take back what you allowed. Otherwise they can take coins from your wallet later on, too.",
      "Move what is left to another wallet if you aren't sure what you signed.",
    ],
    link: { href: ALL_PERMISSIONS, label: "Which apps can still move my coins?" },
  },
  {
    id: "access",
    text: "They have a password or code of mine, or could see my screen",
    steps: [
      "Turn off the internet on that device, and remove the program they had you install.",
      "From another device, change the password of your email first, then of your exchange and your bank. Sign out everywhere, and turn on two-step login.",
      "Call your exchange and your bank, and ask them to lock your account for now.",
    ],
  },
  {
    id: "bank",
    text: "I paid from my bank account or with a card",
    steps: [
      "Call your bank now, at the number on your card. A payment can sometimes still be stopped or called back, but only for a short time.",
      "Say clearly that it was fraud, and ask for the number of your case.",
    ],
  },
  {
    id: "sent",
    text: "I sent them crypto",
    steps: [
      "Write to the exchange or wallet you sent it from, with the link to the transaction. Nobody can undo it, but some exchanges warn others.",
      "Look at where the coins went. If that address belongs to an exchange, tell it as well. It can freeze coins that are still there, usually when the police ask.",
    ],
  },
];

/** For everyone, whatever happened. */
export const ALWAYS: string[] = [
  "Stop talking to them, and don't pay anything more. A fee or tax to get your money back is part of the scam.",
  "Keep everything before it disappears: messages, names, phone numbers, websites, addresses, amounts and links to the transactions. Take pictures of the screen.",
  "Report it, also if the amount is small. Reports are put together, and that is how such groups are found.",
  "Don't believe anyone who offers to get your coins back for a fee, also when they say they are from the police. This is the second scam.",
];

export interface ReportPlace {
  name: string;
  url: string;
  /** What it is for, in English, which is also the key of each translation. */
  about: string;
  /** With the letters as they are said, such as "1300 292 371". */
  phone?: string;
  email?: string;
}

export interface ReportCountry {
  id: string;
  /** In English, which is also the key of each translation. */
  name: string;
  places: ReportPlace[];
}

export const COUNTRIES: ReportCountry[] = [
  {
    id: "AR",
    name: "Argentina",
    places: [
      {
        name: "UFECI",
        url: "https://www.mpf.gob.ar/ufeci/",
        about: "The public prosecutors for crimes on the internet",
        phone: "+54 11 5071-0040",
        email: "denunciasufeci@mpf.gov.ar",
      },
    ],
  },
  {
    id: "AU",
    name: "Australia",
    places: [
      {
        name: "ReportCyber",
        url: "https://www.cyber.gov.au/report-and-recover/report",
        about: "Goes to the police, and helps by phone day and night",
        phone: "1300 292 371",
      },
    ],
  },
  {
    id: "BR",
    name: "Brazil",
    places: [
      {
        name: "Delegacia Virtual",
        url: "https://delegaciavirtual.sinesp.gov.br/",
        about:
          "A police report online, for twelve states. The others have a page of their own, or go to a police station.",
      },
    ],
  },
  {
    id: "CA",
    name: "Canada",
    places: [
      {
        name: "Report Cybercrime and Fraud",
        url: "https://reportcyberandfraud.canada.ca/",
        about: "The Canadian Anti-Fraud Centre and the federal police. Tell your local police too.",
        phone: "1-888-495-8501",
      },
    ],
  },
  {
    id: "CO",
    name: "Colombia",
    places: [
      {
        name: "¡ADenunciar!",
        url: "https://adenunciar.policia.gov.co/adenunciar/",
        about: "A report to the police and the public prosecutors online",
      },
    ],
  },
  {
    id: "FR",
    name: "France",
    places: [
      {
        name: "THESEE",
        url: "https://www.masecurite.interieur.gouv.fr/fr/demarches-en-ligne/thesee-arnaques-internet-plainte-en-ligne",
        about: "A report to the police online, for scams on the internet",
      },
      {
        name: "Info Escroqueries",
        url: "https://police-nationale.interieur.gouv.fr/actualite/info-escroqueries-plate-forme-pour-signaler-escroqueries-sur-internet",
        about: "Free advice by phone, Monday to Friday",
        phone: "0 805 805 817",
      },
    ],
  },
  {
    id: "DE",
    name: "Germany",
    places: [
      {
        name: "Onlinewache",
        url: "https://portal.onlinewache.polizei.de/",
        about: "A report to the police of your state online",
      },
    ],
  },
  {
    id: "MX",
    name: "Mexico",
    places: [
      {
        name: "Guardia Nacional",
        url: "https://www.gob.mx/gncertmx/articulos/en-caso-de-ser-victima-de-algun-ciberdelito-llama-al-088-atencion-ciudadana",
        about: "Tells you by phone how and where to report it",
        phone: "088",
      },
    ],
  },
  {
    id: "PT",
    name: "Portugal",
    places: [
      {
        name: "Queixa Eletrónica",
        url: "https://qe.pj.pt/",
        about: "A report to the criminal police online, with your citizen card",
      },
    ],
  },
  {
    id: "ES",
    name: "Spain",
    places: [
      {
        name: "Policía Nacional",
        url: "https://denuncias.policia.es/",
        about: "A report to the police, which you can start online",
      },
      {
        name: "INCIBE",
        url: "https://www.incibe.es/linea-de-ayuda-en-ciberseguridad",
        about: "Free advice by phone, every day from 8 AM to 11 PM",
        phone: "017",
      },
    ],
  },
  {
    id: "GB",
    name: "United Kingdom",
    places: [
      {
        name: "Report Fraud",
        url: "https://www.reportfraud.police.uk/",
        about: "The police for England, Wales and Northern Ireland. It replaced Action Fraud.",
        phone: "0300 123 2040",
      },
      {
        name: "Police Scotland",
        url: "https://www.scotland.police.uk/contact-us/",
        about: "If you live in Scotland",
        phone: "101",
      },
    ],
  },
  {
    id: "US",
    name: "United States",
    places: [
      {
        name: "IC3",
        url: "https://www.ic3.gov/",
        about:
          "The FBI's office for crimes on the internet. It never calls you, and never asks for money.",
      },
      {
        name: "FTC",
        url: "https://reportfraud.ftc.gov/",
        about: "The government's office for consumers",
      },
    ],
  },
  {
    id: "EU",
    name: "Another country in the EU",
    places: [
      {
        name: "Europol",
        url: "https://www.europol.europa.eu/report-a-crime/report-cybercrime-online",
        about: "Links to where each country takes reports",
      },
    ],
  },
];
