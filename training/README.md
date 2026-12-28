# Training

These steps rebuild `index.js` and `large.js`. They need Node.js and Python 3.12 with `numpy`, `scipy` and `numba`. Each build takes about three minutes after the download.

```sh
sh download.sh data
python prep.py data
python build.py data small ../index.js && node calibrate.mjs data ../index.js
python build.py data large ../large.js && node calibrate.mjs data ../large.js
```

`phrases.txt` lists common greetings and chat phrases that are added to the training text. `greetings.txt` lists the few that are looked up directly. Claude wrote both lists, and native speakers have not checked them.

`calibrate.mjs` sets the `.sure` rule. To measure how `.sure` behaves, run `node sure.mjs data ../index.js` and `node short.mjs data ../index.js`.

Tatoeba updates its exports every week. A new download will therefore give slightly different weights and accuracy. The published weights were trained on files downloaded on 28 December 2026.
