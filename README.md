# Kanthastha

Recite a Sanskrit verse from memory and see which words you missed.

*Kaṇṭhastha* means "held in the throat": learned by heart. Try it: **https://kanthastha.vercel.app**

Demo video (about 95 seconds, no sound): **https://kanthastha.vercel.app/demo.mp4**. It was recorded in a test setup: the voice input is simulated and Sarvam's replies are replayed. Open the live app to try it with your own voice.

Built with [Sarvam AI](https://www.sarvam.ai) for the Sarvam Year-End Hackathon, December 2026.

## What is in it

- 28 traditional stotras and bhajans in Sanskrit, Hindi, Marathi and Kannada.
- **Search** by typing or speaking a name, deity or words, in English spelling or any Indian script. "Laxmi", "Lakshmi" and "ಲಕ್ಷ್ಮೀ" find the same texts.
- **Add your own from a photo of a book page,** read by **Sarvam Document AI**, or paste the words. You compare them with your book before learning them. Sanskrit printed in Kannada or another Indian script works too.
- Texts are never copied from websites or written by a language model, because a wrong word would be learned by heart.
- A microphone picker with a live test, so you know it hears you before you sing.
- Vedic mantras such as the Gayatri are left out on purpose. They depend on svara, which this app cannot check.

## How it works

1. The verse is covered. Uncover single words if you need help.
2. Recite it. A meter shows whether the microphone hears you, and each word lights up as **Saaras v4** hears it, in real time. Repeating a line moves the light back.
3. The app compares that text with the verse and marks each word.
4. **Ask about this verse** by typing or speaking. **Sarvam 105B** answers in your language and Bulbul reads it aloud. Answers are labelled as AI.
5. The meaning is shown in 22 languages. English is fixed text for every built-in stotra, and **Sarvam Translate** covers the rest, labelled as unchecked. **Bulbul v3** reads it aloud in 11 of them. The verse is also written in the script of the chosen language where that script can hold every Sanskrit sound.
6. Verses with mistakes come back tomorrow. Clean ones come back after a longer gap each time.

## What talks to what

    browser  ->  this app's server  ->  api.sarvam.ai
             /api/live     while reciting (WebSocket)            Saaras v4 real-time
             /api/listen   the same, if a WebSocket is blocked   Saaras v4
             /api/recite   the whole recording, after Stop       Saaras v4
             /api/say      one word, read slowly                 Bulbul v3
             /api/photo    the words on a photo of a page        Document AI
             /api/hear     a spoken search or question           Saaras v4
             /api/ask      a question about the verse            Sarvam 105B
             /api/translate  the meaning, in more languages      Sarvam Translate
             /api/speak    the meaning, read aloud               Bulbul v3

The browser never calls Sarvam itself, because that would expose the API key. The server prints a `[sarvam]` line in the terminal for every call.

## Design decisions

- **The language model only answers questions.** It gets the verse and its meaning, is told to say when it is not sure, and every answer is labelled as AI. It never writes the verse and never marks a recitation.
- **The marking uses no language model.** `lib/compare.ts` aligns letters with edit distance, so the same transcript always gets the same marks.
- **Letters are compared, not words,** because speech-to-text joins and splits Sanskrit words. Spelling variants such as गोविन्दं and गोविंदं count as the same.
- **Saaras is not told the expected verse.** Its `keyterms` option would push it to hear the right words and hide mistakes.
- **Fixed meanings come first,** in `lib/library.ts`. We tried generating them with Sarvam 105B, but it added lines and dropped words, which is not acceptable for a sacred text.
- **Long recordings are cut at the quietest moment.** A sung verse is often longer than the 30 seconds Saaras accepts in one request.

## Limits

- It checks memory, not pronunciation or svara. Learn those from a teacher.
- Speech-to-text can silently correct a mistake. The accuracy test below measures how often.
- One letter off is shown as "not heard clearly", not as a mistake.
- Lines may be repeated and are judged by the best repetition, so singing the lines in the wrong order is not reported.
- Bulbul has no Sanskrit voice. Single words are read by its Kannada voice as a reading aid, not as a model for recitation.
- Progress is stored in the browser, on one device.
- Usage limits protect the Sarvam credits, but they are counted in memory by each server, so they are a brake and not a guarantee.

## Run it

Needs Node 20.11 or newer and a Sarvam API key.

    npm install
    cp .env.example .env      # then add your key
    npm run dev               # http://localhost:3000

    npm test                  # comparison and revision schedule

## Accuracy test

Record verse 1 ten times and save the clips in `audio/` as `01` to `10`, in MP3, M4A or WAV. `npm run hear` shows what Saaras hears in any file there.

| Clip | Say |
|---|---|
| 01 to 04 | Correct: slow, normal, fast, sung |
| 05 | Skip काले |
| 06 | नहि only once |
| 07 | गच्छति for रक्षति |
| 08 | मूर्खमते for मूढमते |
| 09 | काले before सन्निहिते |
| 10 | Stop before डुकृञ्करणे |

Then run `npm run eval`. The target is at least 5 of 6 mistakes caught, with false alarms on at most 10% of correct words.

For a quick check without recording, `npm run clips` makes the ten clips with a Bulbul voice and `npm run eval:voice` tests them. A computer voice is clearer than a person, so only the human recordings count as the result.

**With a computer voice (26 December 2026):** 6 of 6 planned mistakes caught, 1 false alarm in 132 correct words (1%). The comparison was improved using these same clips, so expect new recordings to do a little worse.

**With a person singing:** four clips so far, with no planned mistakes labelled. They showed that singers repeat lines and return to the refrain, which the comparison now accepts. The full ten-clip test is still to be done.

## Text

Bhaja Govindam, traditionally attributed to Adi Shankaracharya. Editions differ in places; compare with the one you follow.
