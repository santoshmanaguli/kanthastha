export type Verse = {
  id: string;
  title: string;
  lines: string[][]; // each line split into the words shown and checked
  meaning: string; // written by hand; the only source the explanation may use
};

const line = (text: string) => text.split(" ");

// Bhaja Govindam (Moha Mudgara), traditionally attributed to Adi Shankaracharya.
// Editions differ in places. Proofread against the edition you follow before adding verses.
export const VERSES: Verse[] = [
  {
    id: "bhaja-govindam-1",
    title: "Bhaja Govindam 1",
    lines: [
      line("भज गोविन्दं भज गोविन्दं"),
      line("गोविन्दं भज मूढमते"),
      line("सम्प्राप्ते सन्निहिते काले"),
      line("नहि नहि रक्षति डुकृञ्करणे"),
    ],
    meaning:
      "Worship Govinda, worship Govinda, worship Govinda, O deluded mind. When the appointed time of death comes near, the grammar rule 'dukrn karane' will certainly not protect you.",
  },
  {
    id: "bhaja-govindam-2",
    title: "Bhaja Govindam 2",
    lines: [
      line("मूढ जहीहि धनागमतृष्णां"),
      line("कुरु सद्बुद्धिं मनसि वितृष्णाम्"),
      line("यल्लभसे निजकर्मोपात्तं"),
      line("वित्तं तेन विनोदय चित्तम्"),
    ],
    meaning:
      "O deluded one, give up the thirst for piling up wealth. Turn the mind to good thoughts, free of craving. Be content with whatever wealth comes to you through your own work.",
  },
  {
    id: "bhaja-govindam-21",
    title: "Bhaja Govindam 21",
    lines: [
      line("पुनरपि जननं पुनरपि मरणं"),
      line("पुनरपि जननीजठरे शयनम्"),
      line("इह संसारे बहुदुस्तारे"),
      line("कृपयाऽपारे पाहि मुरारे"),
    ],
    meaning:
      "Birth again, death again, and again lying in a mother's womb. This cycle of worldly life is boundless and very hard to cross. O Murari, out of your compassion, protect me.",
  },
];

export const findVerse = (id: unknown) => VERSES.find((v) => v.id === id);
export const wordsOf = (verse: Verse) => verse.lines.flat();
