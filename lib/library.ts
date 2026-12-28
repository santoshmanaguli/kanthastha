import type { LanguageCode, SourceLanguage } from "./languages";

export type Text = {
  id: string;
  title: string;
  group: string;
  language: SourceLanguage;
  lines: string[][]; // each line split into the words shown and checked
  meaning: Partial<Record<LanguageCode, string>>; // fixed text; other languages use Sarvam Translate
};

const line = (text: string) => text.split(" ");

// Old, traditional texts only. Editions differ in places, so compare with the one you follow.
// Vedic mantras such as the Gayatri are left out on purpose: they depend on svara, which this
// app cannot check, and are learned from a teacher.
// The Kannada, Marathi and Hindi meanings are drafts until a speaker of each has checked them.
export const LIBRARY: Text[] = [
  {
    id: "bhaja-govindam-1",
    title: "Bhaja Govindam 1",
    group: "Bhaja Govindam",
    language: "sa-IN",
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
    group: "Bhaja Govindam",
    language: "sa-IN",
    lines: [
      line("मूढ जहीहि धनागमतृष्णां"),
      line("कुरु सद्बुद्धिं मनसि वितृष्णाम्"),
      line("यल्लभसे निजकर्मोपात्तं"),
      line("वित्तं तेन विनोदय चित्तम्"),
    ],
    meaning: {
      "kn-IN":
        "ಓ ಮೂಢನೇ, ಹಣ ಕೂಡಿಡುವ ದಾಹವನ್ನು ಬಿಡು. ಆಸೆಯಿಲ್ಲದ ಮನಸ್ಸಿನಲ್ಲಿ ಒಳ್ಳೆಯ ವಿಚಾರಗಳನ್ನು ಬೆಳೆಸು. ನಿನ್ನ ಸ್ವಂತ ಕರ್ಮದಿಂದ ದೊರೆತ ಸಂಪತ್ತಿನಿಂದಲೇ ಮನಸ್ಸನ್ನು ಸಂತೋಷಪಡಿಸು.",
      "mr-IN": "हे मूढा, धन साठवण्याची तहान सोड. मनात तृष्णारहित सद्बुद्धी धर. स्वतःच्या कर्माने जे धन मिळते, त्यातच मनाला आनंदी ठेव.",
      "hi-IN":
        "हे मूढ़, धन जोड़ने की तृष्णा छोड़ो। मन में तृष्णा से रहित सद्बुद्धि रखो। अपने कर्म से जो धन मिलता है, उसी से मन को प्रसन्न रखो।",
      "en-IN":
        "O deluded one, give up the thirst for piling up wealth. Fill the mind with good thoughts, free of craving. Be content with whatever wealth comes to you through your own work.",
    },
  },
  {
    id: "bhaja-govindam-4",
    title: "Bhaja Govindam 4",
    group: "Bhaja Govindam",
    language: "sa-IN",
    lines: [
      line("नलिनीदलगतजलमतितरलं"),
      line("तद्वज्जीवितमतिशयचपलम्"),
      line("विद्धि व्याध्यभिमानग्रस्तं"),
      line("लोकं शोकहतं च समस्तम्"),
    ],
    meaning: {
      "en-IN":
        "The water drop on a lotus leaf trembles, and life is just as unsteady. Know that the whole world is seized by disease and pride and struck by grief.",
    },
  },
  {
    id: "bhaja-govindam-21",
    title: "Bhaja Govindam 21",
    group: "Bhaja Govindam",
    language: "sa-IN",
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
  {
    id: "shankara-vandana",
    title: "Shruti Smriti Purananam",
    group: "Adi Shankaracharya and Sharada",
    language: "sa-IN",
    lines: [line("श्रुतिस्मृतिपुराणानाम्"), line("आलयं करुणालयम्"), line("नमामि भगवत्पादशङ्करं"), line("लोकशङ्करम्")],
    meaning: {
      "en-IN":
        "I bow to Shankara Bhagavatpada, the home of the Vedas, the Smritis and the Puranas, the home of compassion, who brings good to the world.",
    },
  },
  {
    id: "sharada",
    title: "Namaste Sharade Devi",
    group: "Adi Shankaracharya and Sharada",
    language: "sa-IN",
    lines: [line("नमस्ते शारदे देवि"), line("काश्मीरपुरवासिनि"), line("त्वामहं प्रार्थये नित्यं"), line("विद्यादानं च देहि मे")],
    meaning: {
      "en-IN":
        "Salutations to you, Goddess Sharada, who dwells in Kashmir. I pray to you always. Give me the gift of knowledge.",
    },
  },
  {
    id: "nirvana-shatkam-1",
    title: "Nirvana Shatkam 1",
    group: "Adi Shankaracharya and Sharada",
    language: "sa-IN",
    lines: [
      line("मनोबुद्ध्यहङ्कारचित्तानि नाहं"),
      line("न च श्रोत्रजिह्वे न च घ्राणनेत्रे"),
      line("न च व्योम भूमिर्न तेजो न वायुः"),
      line("चिदानन्दरूपः शिवोऽहं शिवोऽहम्"),
    ],
    meaning: {
      "en-IN":
        "I am not mind, intellect, ego or memory. I am not hearing, taste, smell or sight. I am not space, earth, fire or air. I am the form of consciousness and bliss. I am Shiva, I am Shiva.",
    },
  },
  {
    id: "guru-brahma",
    title: "Gurur Brahma",
    group: "Daily prayers",
    language: "sa-IN",
    lines: [line("गुरुर्ब्रह्मा गुरुर्विष्णुः"), line("गुरुर्देवो महेश्वरः"), line("गुरुः साक्षात् परं ब्रह्म"), line("तस्मै श्रीगुरवे नमः")],
    meaning: {
      "en-IN":
        "The Guru is Brahma, the Guru is Vishnu, the Guru is the god Maheshvara. The Guru is the supreme Brahman itself. Salutations to that revered Guru.",
    },
  },
  {
    id: "vakratunda",
    title: "Vakratunda Mahakaya (Ganesha)",
    group: "Daily prayers",
    language: "sa-IN",
    lines: [line("वक्रतुण्ड महाकाय"), line("सूर्यकोटिसमप्रभ"), line("निर्विघ्नं कुरु मे देव"), line("सर्वकार्येषु सर्वदा")],
    meaning: {
      "en-IN":
        "O Lord with the curved trunk and mighty body, bright as ten million suns, make all my work free of obstacles, always.",
    },
  },
  {
    id: "karagre",
    title: "Karagre Vasate Lakshmi",
    group: "Daily prayers",
    language: "sa-IN",
    lines: [line("कराग्रे वसते लक्ष्मीः"), line("करमध्ये सरस्वती"), line("करमूले तु गोविन्दः"), line("प्रभाते करदर्शनम्")],
    meaning: {
      "en-IN":
        "Lakshmi dwells at the tips of the fingers, Saraswati in the middle of the palm, and Govinda at its base. So look at your hands in the morning.",
    },
  },
  {
    id: "tvameva-mata",
    title: "Tvameva Mata",
    group: "Daily prayers",
    language: "sa-IN",
    lines: [
      line("त्वमेव माता च पिता त्वमेव"),
      line("त्वमेव बन्धुश्च सखा त्वमेव"),
      line("त्वमेव विद्या द्रविणं त्वमेव"),
      line("त्वमेव सर्वं मम देव देव"),
    ],
    meaning: {
      "en-IN":
        "You alone are my mother and my father. You alone are my relative and my friend. You alone are knowledge and wealth. You are everything to me, God of gods.",
    },
  },
  {
    id: "saraswati-vandana",
    title: "Ya Kundendu (Saraswati)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [
      line("या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता"),
      line("या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना"),
      line("या ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा पूजिता"),
      line("सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा"),
    ],
    meaning: {
      "en-IN":
        "She is white as jasmine, the moon and a garland of snow, and dressed in pure white. Her hands are graced by the fine veena, and she sits on a white lotus. Brahma, Vishnu, Shiva and the other gods always worship her. May that Goddess Saraswati, who removes all dullness, protect me.",
    },
  },
  {
    id: "shantakaram",
    title: "Shantakaram (Vishnu)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [
      line("शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं"),
      line("विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्"),
      line("लक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यं"),
      line("वन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम्"),
    ],
    meaning: {
      "en-IN":
        "I bow to Vishnu, peaceful in form, resting on the serpent, with the lotus at his navel, the lord of the gods. He supports the universe, is vast as the sky, cloud-coloured and beautiful. He is the beloved of Lakshmi, lotus-eyed, reached by yogis in meditation. He removes the fear of worldly life and is the one lord of all worlds.",
    },
  },
  {
    id: "karpura-gauram",
    title: "Karpura Gauram (Shiva)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [
      line("कर्पूरगौरं करुणावतारं"),
      line("संसारसारं भुजगेन्द्रहारम्"),
      line("सदा वसन्तं हृदयारविन्दे"),
      line("भवं भवानीसहितं नमामि"),
    ],
    meaning: {
      "en-IN":
        "White as camphor, compassion itself, the essence of the world, wearing the king of serpents as a garland, always dwelling in the lotus of the heart: I bow to Shiva together with Bhavani.",
    },
  },
  {
    id: "sarva-mangala",
    title: "Sarva Mangala Mangalye (Durga)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [line("सर्वमङ्गलमाङ्गल्ये"), line("शिवे सर्वार्थसाधिके"), line("शरण्ये त्र्यम्बके गौरि"), line("नारायणि नमोऽस्तु ते")],
    meaning: {
      "en-IN":
        "You are the good in all that is good, O auspicious one who fulfils every aim. You are the refuge, the three-eyed Gauri. O Narayani, salutations to you.",
    },
  },
  {
    id: "lingashtakam-1",
    title: "Lingashtakam 1 (Shiva)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [
      line("ब्रह्ममुरारिसुरार्चितलिङ्गं"),
      line("निर्मलभासितशोभितलिङ्गम्"),
      line("जन्मजदुःखविनाशकलिङ्गं"),
      line("तत् प्रणमामि सदाशिवलिङ्गम्"),
    ],
    meaning: {
      "en-IN":
        "I bow to that Linga of Sadashiva, worshipped by Brahma, Vishnu and the gods, pure, shining and beautiful, which destroys the sorrows that come with birth.",
    },
  },
  {
    id: "madhurashtakam-1",
    title: "Madhurashtakam 1 (Krishna)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [line("अधरं मधुरं वदनं मधुरं"), line("नयनं मधुरं हसितं मधुरम्"), line("हृदयं मधुरं गमनं मधुरं"), line("मधुराधिपतेरखिलं मधुरम्")],
    meaning: {
      "en-IN":
        "His lips are sweet, his face is sweet, his eyes are sweet, his smile is sweet. His heart is sweet, his walk is sweet. Everything about the Lord of Mathura is sweet.",
    },
  },
  {
    id: "achyutashtakam-1",
    title: "Achyutashtakam 1 (Vishnu)",
    group: "Stotras to a deity",
    language: "sa-IN",
    lines: [
      line("अच्युतं केशवं रामनारायणं"),
      line("कृष्णदामोदरं वासुदेवं हरिम्"),
      line("श्रीधरं माधवं गोपिकावल्लभं"),
      line("जानकीनायकं रामचन्द्रं भजे"),
    ],
    meaning: {
      "en-IN":
        "I worship Achyuta, Keshava, Rama, Narayana, Krishna, Damodara, Vasudeva, Hari, Shridhara, Madhava, the beloved of the gopis, and Ramachandra, the lord of Janaki.",
    },
  },
  {
    id: "gita-2-47",
    title: "Gita 2.47",
    group: "Bhagavad Gita",
    language: "sa-IN",
    lines: [line("कर्मण्येवाधिकारस्ते"), line("मा फलेषु कदाचन"), line("मा कर्मफलहेतुर्भूर्"), line("मा ते सङ्गोऽस्त्वकर्मणि")],
    meaning: {
      "en-IN":
        "Your right is to action alone, never to its fruits. Do not let the fruits of action be your motive, and do not be attached to inaction.",
    },
  },
  {
    id: "gita-4-7",
    title: "Gita 4.7",
    group: "Bhagavad Gita",
    language: "sa-IN",
    lines: [line("यदा यदा हि धर्मस्य"), line("ग्लानिर्भवति भारत"), line("अभ्युत्थानमधर्मस्य"), line("तदात्मानं सृजाम्यहम्")],
    meaning: { "en-IN": "Whenever dharma declines and adharma rises, O Bharata, I bring myself forth." },
  },
  {
    id: "hanuman-chalisa-doha",
    title: "Hanuman Chalisa: opening doha",
    group: "Bhajans and aartis",
    language: "hi-IN",
    lines: [line("श्रीगुरु चरन सरोज रज"), line("निज मनु मुकुरु सुधारि"), line("बरनउँ रघुबर बिमल जसु"), line("जो दायकु फल चारि")],
    meaning: {
      "en-IN":
        "Having cleaned the mirror of my mind with the dust of my Guru's lotus feet, I describe the pure glory of Rama, which gives the four fruits of life.",
    },
  },
  {
    id: "hanuman-chalisa-1",
    title: "Hanuman Chalisa 1 and 2",
    group: "Bhajans and aartis",
    language: "hi-IN",
    lines: [
      line("जय हनुमान ज्ञान गुन सागर"),
      line("जय कपीस तिहुँ लोक उजागर"),
      line("राम दूत अतुलित बल धामा"),
      line("अंजनि पुत्र पवनसुत नामा"),
    ],
    meaning: {
      "en-IN":
        "Victory to Hanuman, ocean of wisdom and virtue. Victory to the lord of monkeys, famous in the three worlds. You are Rama's messenger, the home of matchless strength, known as Anjani's son and the son of the wind.",
    },
  },
  {
    id: "hanuman-chalisa-3",
    title: "Hanuman Chalisa 3 and 4",
    group: "Bhajans and aartis",
    language: "hi-IN",
    lines: [
      line("महाबीर बिक्रम बजरंगी"),
      line("कुमति निवार सुमति के संगी"),
      line("कंचन बरन बिराज सुबेसा"),
      line("कानन कुंडल कुंचित केसा"),
    ],
    meaning: {
      "en-IN":
        "Great hero, mighty, with a body strong as a thunderbolt, you drive away bad thoughts and keep company with good ones. You are golden in colour and finely dressed, with earrings and curly hair.",
    },
  },
  {
    id: "raghupati-raghav",
    title: "Raghupati Raghav Raja Ram",
    group: "Bhajans and aartis",
    language: "hi-IN",
    lines: [line("रघुपति राघव राजाराम"), line("पतित पावन सीताराम")],
    meaning: { "en-IN": "Rama, lord of the Raghus, King Rama, and Sita and Rama, who purify the fallen." },
  },
  {
    id: "payo-ji",
    title: "Payo Ji Maine (Mirabai)",
    group: "Bhajans and aartis",
    language: "hi-IN",
    lines: [line("पायो जी मैंने राम रतन धन पायो"), line("वस्तु अमोलिक दी मेरे सतगुरु"), line("किरपा करी अपनायो")],
    meaning: {
      "en-IN":
        "I have found the jewel, the wealth of Rama's name. My true Guru gave me this priceless thing and in his grace made me his own.",
    },
  },
  {
    id: "om-jai-jagdish",
    title: "Om Jai Jagdish Hare",
    group: "Bhajans and aartis",
    language: "hi-IN",
    lines: [line("ॐ जय जगदीश हरे"), line("स्वामी जय जगदीश हरे"), line("भक्त जनों के संकट"), line("क्षण में दूर करे")],
    meaning: {
      "en-IN": "Victory to Hari, the Lord of the universe, who removes the troubles of his devotees in a moment.",
    },
  },
  {
    id: "sukhakarta",
    title: "Sukhakarta Dukhaharta (Ganesha, Marathi)",
    group: "Bhajans and aartis",
    language: "mr-IN",
    lines: [
      line("सुखकर्ता दुःखहर्ता वार्ता विघ्नाची"),
      line("नुरवी पुरवी प्रेम कृपा जयाची"),
      line("सर्वांगी सुंदर उटी शेंदुराची"),
      line("कंठी झळके माळ मुक्ताफळांची"),
    ],
    meaning: {
      "en-IN":
        "He gives happiness and removes sorrow, and leaves no trace of obstacles. His grace fills us with love. His whole body is beautiful, covered in red shendur, and a necklace of pearls shines at his neck.",
    },
  },
  {
    id: "bhagyada-lakshmi",
    title: "Bhagyada Lakshmi Baramma (Kannada)",
    group: "Bhajans and aartis",
    language: "kn-IN",
    lines: [line("ಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ ಬಾರಮ್ಮ"), line("ನಮ್ಮಮ್ಮ ನೀ ಸೌಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ ಬಾರಮ್ಮ")],
    meaning: { "en-IN": "Come, Lakshmi, giver of good fortune. Come, our mother, Lakshmi of great good fortune." },
  },
];

export const wordsOf = (text: Text) => text.lines.flat();
