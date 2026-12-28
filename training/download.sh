#!/bin/sh
# usage: sh download.sh <data dir>. Fetches about 150 MB of training and test text.
set -e
D=$1; mkdir -p "$D/smolsent" "$D/smoldoc" "$D/tatoeba" "$D/flores"
H=https://huggingface.co/datasets/google/smol/resolve/main
get() { curl -sfL --retry 2 -o "$2" "$1"; }
for l in ha yo ig so sw zu xh sn rw lg wo om ln ny tn ak ee bm mg qu ay gn; do get "$H/smolsent/en_$l.jsonl" "$D/smolsent/$l.jsonl"; done
for l in ha yo ig so sw zu xh sn rw lg wo om ln ny tn ak ee bm mg; do get "$H/smoldoc/en_$l.jsonl" "$D/smoldoc/$l.jsonl"; done
for l in eng fra spa por ind deu ita nld tur vie tgl pol swe ron ces hun fin dan hrv lit cat; do get "https://downloads.tatoeba.org/exports/per_language/$l/${l}_sentences.tsv.bz2" "$D/tatoeba/$l.tsv.bz2"; done
get https://dl.fbaipublicfiles.com/nllb/flores200_dataset.tar.gz "$D/flores/f.tar.gz"
tar xzf "$D/flores/f.tar.gz" -C "$D/flores"
