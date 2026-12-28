/** Who each text is traditionally ascribed to, by the start of its title. Texts without a settled author are left out. */
const AUTHORS: Record<string, string> = {
  "Bhaja Govindam": "Adi Shankaracharya",
  "Nirvana Shatkam": "Adi Shankaracharya",
  Achyutashtakam: "Adi Shankaracharya",
  Madhurashtakam: "Vallabhacharya",
  Gita: "Vyasa, as part of the Mahabharata; Krishna speaks this verse to Arjuna",
  "Hanuman Chalisa": "Tulsidas",
  "Payo Ji Maine": "Mirabai",
  "Om Jai Jagdish Hare": "Shardha Ram Phillauri",
  "Sukhakarta Dukhaharta": "Samarth Ramdas",
  "Bhagyada Lakshmi Baramma": "Purandara Dasa",
};

export const authorOf = (title: string): string | undefined =>
  Object.entries(AUTHORS).find(([start]) => title.startsWith(start))?.[1];
