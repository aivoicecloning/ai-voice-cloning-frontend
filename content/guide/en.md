# AI voice cloning guide: how to clone a voice, step by step

**English** · [Dansk](translations/README.da.md) · [Deutsch](translations/README.de.md) · [Español](translations/README.es.md) · [Filipino](translations/README.tl.md) · [Français](translations/README.fr.md) · [Indonesia](translations/README.id.md) · [Italiano](translations/README.it.md) · [Kiswahili](translations/README.sw.md) · [Melayu](translations/README.ms.md) · [Nederlands](translations/README.nl.md) · [Norsk](translations/README.no.md) · [Polski](translations/README.pl.md) · [Português](translations/README.pt.md) · [Suomi](translations/README.fi.md) · [Svenska](translations/README.sv.md) · [Tiếng Việt](translations/README.vi.md) · [Türkçe](translations/README.tr.md) · [Ελληνικά](translations/README.el.md) · [Русский](translations/README.ru.md) · [עברית](translations/README.he.md) · [العربية](translations/README.ar.md) · [हिन्दी](translations/README.hi.md) · [ไทย](translations/README.th.md) · [ລາວ](translations/README.lo.md) · [မြန်မာ](translations/README.my.md) · [ខ្មែរ](translations/README.km.md) · [한국어](translations/README.ko.md) · [日本語](translations/README.ja.md) · [中文](translations/README.zh.md)

A practical guide to AI voice cloning: how to record a sample, prepare the text, check the result, choose between voice
cloning tools and stay within the rules. It works for any tool that clones a voice from a short sample.

Written by the makers of [AI Voice Cloning](https://aivoicecloning.dev), an open-source voice cloning service. Advice
that applies only to our service is marked as such.

**Contents:** [Short answer](#short-answer) · [How it works](#how-does-ai-voice-cloning-work) ·
[1. Permission](#step-1-get-permission) · [2. Sample](#step-2-record-the-voice-sample) ·
[3. Text](#step-3-prepare-the-text) · [4. Generate](#step-4-generate-and-check) ·
[5. Other languages](#step-5-generate-speech-in-another-language) · [Problems](#common-problems-and-fixes) ·
[Choosing a tool](#how-to-choose-a-voice-cloning-tool) · [Questions](#questions)

## Short answer

To clone a voice, record 10 to 30 seconds of one person speaking in a quiet room. Upload the recording to a voice cloner
(also called a voice clone generator), enter your text and generate the speech. Clone only your own voice or that of
someone who has given permission.

## How does AI voice cloning work?

A speech model takes a voice sample and your text, then reads the text aloud in a similar voice. There are two
approaches:

| | Cloning from a short sample | Training a model on one voice |
|---|---|---|
| Also called | Zero-shot or instant cloning | Fine-tuning, professional cloning |
| Recording needed | Seconds | Usually half an hour to several hours |
| Ready | At once | After training |
| Good for | Most tasks, drafts, projects with many voices | Frequent use of one voice when subtle details matter |

This guide is about the first approach.

## Step 1. Get permission

- You don't need permission to clone your own voice. For anyone else's, get clear consent, preferably in writing.
- Agree on where the voice will be used, for how long, and what happens if the person changes their mind.
- Never use a clone to deceive people, impersonate someone or bypass voice authentication.
- Tell listeners that the voice is synthetic where the law or the platform requires it. Rules differ between countries.

## Step 2. Record the voice sample

The sample matters more than any setting: along with the voice, the model can pick up noise, echo and mood.

- [ ] One speaker, no music, no other voices
- [ ] A quiet room with soft furniture, not a kitchen or an empty office
- [ ] The same distance from the microphone all the time
- [ ] 10 to 30 seconds of continuous speech
- [ ] The tone you want to hear in the result: for calm speech, speak calmly
- [ ] No clipping: if loud words crackle, move away from the microphone
- [ ] Complete sentences, with nothing cut off at either end

A text to read aloud, with a statement, a list and a question:

> This morning I walked to the market by the river. The sellers were already laying out apples, bread and flowers. Do you
> know that feeling when a city is just waking up? I bought some coffee, sat down on a bench and simply listened.

If you already have a recording, cut out a clean part with [ffmpeg](https://ffmpeg.org). This command skips the first 5
seconds and saves the next 20 as a mono WAV file:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

If the tool asks for a transcript of the sample, write down exactly what was said. With many models, the clone then
sounds more like the original.

## Step 3. Prepare the text

- Write out numbers, dates and abbreviations when pronunciation matters: "twenty twenty-six", not "2026".
- Use punctuation for pauses. Split very long sentences.
- If the tool mispronounces an unusual name, spell it the way it sounds.
- Generate long texts one paragraph at a time, so a mistake costs you one paragraph and not the whole recording.

## Step 4. Generate and check

1. Start with two or three sentences, not the whole text.
2. Listen through headphones. Does it sound like the same person? Are all the words there? Is the stress right?
3. If the voice is off, change the sample. If the words are read wrongly, change the text.
4. Generate the rest and listen to all of it before publishing. Speech models sometimes skip or repeat words.

## Step 5. Generate speech in another language

Many models can speak a language that isn't in the sample. The text must be in that language, so translate it first or
let the tool do it.

- You may still hear a slight accent from the speaker's own language.
- Machine translation makes mistakes. Have a native speaker check anything important.
- Quality varies by language, so test yours before you plan a project around it.

## Common problems and fixes

| Problem | Likely cause | What to do |
|---|---|---|
| The voice doesn't sound like the original | Short, noisy or untypical sample | Record 20 to 30 seconds of clean speech in your usual voice |
| Hiss or echo in the result | It is already in the sample | Record in a quieter room with soft furniture |
| Flat, dull reading | The sample is flat | Record a livelier sample |
| Skipped or repeated words | Long sentences or paragraphs | Shorten them and generate that part again |
| Numbers are read wrongly | Digits and abbreviations | Write them as words |
| The voice changes between parts | Different samples or models | Use the same sample and model for the whole project |

## How to choose a voice cloning tool

Ask these questions about each of the voice cloning tools you compare:

1. **Languages.** Does it speak yours, and can you hear an example?
2. **Sample.** How long must it be, and is training required?
3. **Privacy.** Who gets the sample? Is it used to train models? Can you delete it?
4. **Rights.** Can you use the result commercially?
5. **Price.** Do you pay a subscription or per use? Do unused credits expire?
6. **Consent.** Does the tool ask whether the speaker agreed? If it doesn't, that's a bad sign.
7. **Hosting.** Can you run it yourself if the recordings must not leave your servers?

### How our service answers them

[AI Voice Cloning](https://aivoicecloning.dev) speaks 30 languages, uses a sample of 5 to 30 seconds and doesn't train
models on it. You can delete a voice at any time. A sample goes to a partner speech service only if you allow it. The
[terms](https://aivoicecloning.dev/terms) allow commercial use. You pay per character, by subscription or once, and a new
account gets 300 free tokens. The website and backend are open source. The speech engine is not included.

## Questions

### How long should a voice sample be?

For cloning from a short sample, 10 to 30 seconds of clean speech is enough. A short, clean recording is better than a
long, noisy one.

### Can I clone a voice for free?

Yes. You can run open speech models on your own computer, usually with a good graphics card, and many online voice
cloners have a free allowance. Check the model's licence before commercial use.

### Is voice cloning legal?

It depends on the country and on the use. The safest choice is your own voice or one you have permission to clone.
Impersonation and fraud can have legal consequences. This guide is not legal advice.

### What is the difference between voice cloning and text to speech?

Ordinary text to speech uses preset voices. Voice cloning reads your text in the voice of a particular person.

### Where is a cloned voice useful?

[Audiobooks](https://aivoicecloning.dev/use-cases/audiobooks),
[phone messages](https://aivoicecloning.dev/use-cases/customer-support),
[dubbing and games](https://aivoicecloning.dev/use-cases/video-and-games),
[podcasts and videos](https://aivoicecloning.dev/use-cases/content-creators). People who may lose their voice to an
illness can also [keep it for later](https://aivoicecloning.dev/use-cases/assistants).

## Corrections

Found a mistake or know a better way? Open an issue.

## Licence

Text: [CC BY 4.0](LICENSE). You may copy, translate and republish it if you credit AI Voice Cloning and link to this guide.
