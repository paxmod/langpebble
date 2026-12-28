# langpebble, by Paxmod

**Know what language a message is in, with 20 KB of JavaScript.** [Try the demo](https://paxmod.github.io/langpebble/)

langpebble detects 43 languages, including 22 that are often poorly served. It works offline, has no dependencies, and sends no text anywhere. The main file is 20 KB (15 KB gzipped), and a 100 KB version (77 KB gzipped) is more accurate.

It is made by [Paxmod](https://www.paxmod.com), the chat moderation API for safer communities.

```sh
npm install @paxmod/langpebble
```

```js
import detect from '@paxmod/langpebble'              // 20 KB
import detectLarge from '@paxmod/langpebble/large'   // 100 KB, same functions

detect('Ina kwana, yaya aiki?')[0]           // ['ha', score]
detect('Ina kwana', ['ha', 'yo', 'en'])      // choose only from these languages
detect('ok').sure                            // false means "not sure"
```

The result is a ranked list. Scores rank languages within one text and are not probabilities. Text without Latin letters returns an empty list.

## Languages

Hausa `ha`, Yoruba `yo`, Igbo `ig`, Somali `so`, Swahili `sw`, Zulu `zu`, Xhosa `xh`, Shona `sn`, Kinyarwanda `rw`, Luganda `lg`, Wolof `wo`, Oromo `om`, Lingala `ln`, Chichewa `ny`, Tswana `tn`, Akan (Twi) `ak`, Ewe `ee`, Bambara `bm`, Malagasy `mg`, Quechua `qu`, Aymara `ay`, Guarani `gn`, English `en`, French `fr`, Spanish `es`, Portuguese `pt`, Indonesian `id`, German `de`, Italian `it`, Dutch `nl`, Turkish `tr`, Vietnamese `vi`, Tagalog `tl`, Polish `pl`, Swedish `sv`, Romanian `ro`, Czech `cs`, Hungarian `hu`, Finnish `fi`, Danish `da`, Croatian `hr`, Lithuanian `lt` and Catalan `ca`.

## Accuracy on edited text

These figures come from 200 FLORES-200 test sentences per language, none of which were used for training or tuning. Each tool chose from every language it knows. A language that a tool does not support counts as a miss.

| Tool | Size | 22 under-served languages, about 20 characters | 21 major languages, about 20 characters | All 43 languages, full sentence |
|---|---|---|---|---|
| langpebble/large | 0.1 MB | 87.2% | 88.0% | 99.4% |
| langpebble | 0.02 MB | 82.0% | 82.3% | 99.1% |
| py3langid | 4.6 MB | 55.5% | 80.8% | 80.4% |
| franc | 0.36 MB | 45.8% | 46.0% | 82.3% |
| CLD3 | 6.5 MB | 30.6% | 67.8% | 67.9% |
| Lingua | 307 MB | 29.5% | 83.2% | 66.1% |
| fastText `lid.176.ftz` | 0.9 MB | 6.3% | 78.5% | 53.6% |
| eld | 9.3 MB | 4.3% | 88.0% | 48.8% |

Coverage explains much of the difference. The next table limits both tools to the languages they share, again at about 20 characters.

| Rival | Shared languages | Rival | langpebble | langpebble/large |
|---|---|---|---|---|
| eld | 21 | 94.1% | 84.0% | 89.3% |
| py3langid | 35 | 89.3% | 82.6% | 87.8% |
| Lingua | 29 | 87.9% | 82.0% | 87.7% |
| tinyld | 19 | 83.0% | 85.3% | 90.4% |
| fastText `lid.176.ftz` | 27 | 70.9% | 84.6% | 89.7% |
| franc | 40 | 65.2% | 82.1% | 87.6% |

The comparison favours langpebble in one respect: its settings were tuned on different sentences from the same FLORES-200 collection. The large specialist models GlotLID and NLLB were not tested.

## Accuracy on casual text

The chat test has 148 short messages in the 21 major languages, such as "gonna be late sorry" and "wo bist du gerade". Claude wrote them for this project, and native speakers have not checked them. The test is small, so differences of a few points are not meaningful. The everyday test has short Tatoeba and SMOL text that langpebble did not train on. At least one rival, fastText, was trained on Tatoeba and may have seen some of it.

Both tools are limited to the languages they share.

| Rival | Chat: rival | Chat: langpebble | Chat: large | Everyday, up to 10 characters: rival | langpebble | large |
|---|---|---|---|---|---|---|
| eld | 95.0% | 89.4% | 94.3% | 83.0% | 77.0% | 84.2% |
| tinyld | 88.1% | 91.8% | 95.5% | 72.4% | 77.8% | 84.0% |
| py3langid | 86.5% | 89.2% | 93.9% | 69.5% | 71.7% | 80.9% |
| Lingua | 83.1% | 89.2% | 94.6% | 70.4% | 72.3% | 80.9% |
| fastText `lid.176.ftz` | 82.4% | 89.9% | 94.6% | 59.6% | 75.3% | 83.5% |

On the chat test, `.sure` was true for 62% (small) and 85% (large) of messages. The small version was then wrong once, and the large version was never wrong. The [benchmark folder](benchmark/README.md) contains the scripts, messages and versions.

## Limitations

- Text in an unsupported Latin-script language is still ranked against the 43 languages. Check `.sure` before using the result. On 83 unsupported languages, `.sure` was false for 76% to 82% of samples, depending on length and version. The rest received a wrong label.
- `.sure` is also false for some supported text. At about 20 characters the rate was 37% for the small version and 25% for the large version. On full sentences it was 4% to 7%.
- About 50 common greetings, such as "hi", "hola" and "ina kwana", are looked up in a list. Each goes to the language where it is most common, so "hola" is Spanish even though Catalan uses it too. Other single words are usually too short to identify.
- Casual text in the 22 under-served languages has only been tested on short extracts from SMOL, not on real messages. Text that mixes languages has not been tested.
- Zulu and Xhosa are often confused, as are Swedish and Danish.

## Licence and attribution

langpebble is made by [Paxmod](https://www.paxmod.com) and released under the [Apache 2.0 licence](LICENSE). You can use, change and sell it, including in commercial products.

**Attribution to Paxmod is required.** If you distribute langpebble, or something built from it, keep the copyright line at the top of the code files and include the contents of the [NOTICE](NOTICE) file.

The training data came from Google SMOL and Tatoeba, which are credited in [CREDITS.md](CREDITS.md). The [training folder](training/README.md) contains the scripts that rebuild the detector.

## About Paxmod

[Paxmod](https://www.paxmod.com) checks chat messages for harassment, personal information and grooming risk before they reach other people. langpebble tells you which language a message is in. Paxmod tells you whether it belongs in your community. See the [docs](https://www.paxmod.com/docs) to add it to a game, forum or app.
