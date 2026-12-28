# Benchmark

Run these commands from this folder, after downloading and preparing the data in `../training`.

```sh
npm install --prefix rivals franc@6.2.0 tinyld@1.3.4 eld@2.1.1 cld3-asm@4.0.0 lande@1.0.10
pip install fast-langdetect==1.2.0 lingua-language-detector==2.2.0 py3langid==0.4.0
mkdir out
node run.mjs items rivals ../training/data out
for t in langpebble franc tinyld eld cld3 lande; do node run.mjs $t rivals ../training/data out; done
for t in fasttext langid lingua; do python run.py $t out; done
node score.mjs out
```

Add `../large.js` to the end of the `langpebble` and `score.mjs` commands to test the large version. `score.mjs` prints accuracy at 20 characters, 40 characters and full sentences. "LIMITED" restricts both tools to the languages they share. CLD3 cannot be restricted.

To run the casual text tests, use a second output folder and the same runners.

```sh
mkdir casual
node run.mjs casual rivals ../training/data casual
for t in franc tinyld eld cld3 lande; do node run.mjs $t rivals ../training/data casual; done
for t in fasttext langid lingua; do python run.py $t casual; done
node everyday.mjs casual ../index.js ../large.js
```

`chat.txt` contains the chat messages. `training/prep.py` removes them from the training text.
