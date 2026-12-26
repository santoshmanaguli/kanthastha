import type { LanguageCode } from "./languages";

export type Verse = {
  id: string;
  title: string;
  lines: string[][]; // each line split into the words shown and checked
  meaning: Record<LanguageCode, string>; // fixed text, so a language model cannot change the sense
};

const line = (text: string) => text.split(" ");

// Bhaja Govindam (Moha Mudgara), traditionally attributed to Adi Shankaracharya.
// Editions differ in places. Proofread against the edition you follow before adding verses.
// The translations are drafts until a speaker of each language has checked them.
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
    meaning: {
      "kn-IN":
        "ಓ ಮೂಢ ಮನಸ್ಸೇ, ಗೋವಿಂದನನ್ನು ಭಜಿಸು, ಗೋವಿಂದನನ್ನು ಭಜಿಸು, ಗೋವಿಂದನನ್ನೇ ಭಜಿಸು. ಮರಣದ ಸಮಯ ಹತ್ತಿರ ಬಂದಾಗ, ವ್ಯಾಕರಣದ ನಿಯಮಗಳು ನಿನ್ನನ್ನು ಖಂಡಿತ ಕಾಪಾಡುವುದಿಲ್ಲ.",
      "mr-IN":
        "हे मूढ मना, गोविंदाला भज, गोविंदाला भज, गोविंदालाच भज. मृत्यूची वेळ जवळ आली की व्याकरणाचे नियम तुझे रक्षण मुळीच करणार नाहीत.",
      "hi-IN":
        "हे मूढ़ मन, गोविंद को भजो, गोविंद को भजो, गोविंद को ही भजो। मृत्यु का समय निकट आने पर व्याकरण के नियम तुम्हारी रक्षा बिल्कुल नहीं करेंगे।",
      "en-IN":
        "O deluded mind, worship Govinda, worship Govinda, worship Govinda alone. When the time of death comes near, the rules of grammar will certainly not protect you.",
    },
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
    meaning: {
      "kn-IN":
        "ಓ ಮೂಢನೇ, ಹಣ ಕೂಡಿಡುವ ದಾಹವನ್ನು ಬಿಡು. ಆಸೆಯಿಲ್ಲದ ಮನಸ್ಸಿನಲ್ಲಿ ಒಳ್ಳೆಯ ವಿಚಾರಗಳನ್ನು ಬೆಳೆಸು. ನಿನ್ನ ಸ್ವಂತ ಕರ್ಮದಿಂದ ದೊರೆತ ಸಂಪತ್ತಿನಿಂದಲೇ ಮನಸ್ಸನ್ನು ಸಂತೋಷಪಡಿಸು.",
      "mr-IN":
        "हे मूढा, धन साठवण्याची तहान सोड. मनात तृष्णारहित सद्बुद्धी धर. स्वतःच्या कर्माने जे धन मिळते, त्यातच मनाला आनंदी ठेव.",
      "hi-IN":
        "हे मूढ़, धन जोड़ने की तृष्णा छोड़ो। मन में तृष्णा से रहित सद्बुद्धि रखो। अपने कर्म से जो धन मिलता है, उसी से मन को प्रसन्न रखो।",
      "en-IN":
        "O deluded one, give up the thirst for piling up wealth. Fill the mind with good thoughts, free of craving. Be content with whatever wealth comes to you through your own work.",
    },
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
    meaning: {
      "kn-IN":
        "ಮತ್ತೆ ಹುಟ್ಟು, ಮತ್ತೆ ಸಾವು, ಮತ್ತೆ ತಾಯಿಯ ಗರ್ಭದಲ್ಲಿ ಮಲಗುವುದು. ಈ ಸಂಸಾರವು ಅಪಾರ, ದಾಟಲು ಬಹಳ ಕಷ್ಟ. ಓ ಮುರಾರಿ, ಕೃಪೆಯಿಂದ ನನ್ನನ್ನು ಕಾಪಾಡು.",
      "mr-IN":
        "पुन्हा जन्म, पुन्हा मरण, पुन्हा आईच्या गर्भात निजणे. हा संसार अपार आणि तरून जाण्यास अतिशय कठीण आहे. हे मुरारी, कृपा करून माझे रक्षण कर.",
      "hi-IN":
        "फिर जन्म, फिर मृत्यु, फिर माता के गर्भ में शयन। यह संसार अपार है और इसे पार करना बहुत कठिन है। हे मुरारी, कृपा करके मेरी रक्षा करो।",
      "en-IN":
        "Birth again, death again, and again lying in a mother's womb. This worldly life is boundless and very hard to cross. O Murari, out of your compassion, protect me.",
    },
  },
];

export const findVerse = (id: unknown) => VERSES.find((v) => v.id === id);
export const wordsOf = (verse: Verse) => verse.lines.flat();
