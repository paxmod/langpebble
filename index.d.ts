/** Languages this detector knows, as ISO 639-1 codes. */
export type Language =
  | 'ha'
  | 'yo'
  | 'ig'
  | 'so'
  | 'sw'
  | 'zu'
  | 'xh'
  | 'sn'
  | 'rw'
  | 'lg'
  | 'wo'
  | 'om'
  | 'ln'
  | 'ny'
  | 'tn'
  | 'ak'
  | 'ee'
  | 'bm'
  | 'mg'
  | 'qu'
  | 'ay'
  | 'gn'
  | 'en'
  | 'fr'
  | 'es'
  | 'pt'
  | 'id'
  | 'de'
  | 'it'
  | 'nl'
  | 'tr'
  | 'vi'
  | 'tl'
  | 'pl'
  | 'sv'
  | 'ro'
  | 'cs'
  | 'hu'
  | 'fi'
  | 'da'
  | 'hr'
  | 'lt'
  | 'ca';
export type Result = [language: Language, score: number][] & {
  /** False or missing means "not sure". */
  sure?: boolean;
};
/**
 * Rank languages for a text, best first. Returns an empty list if the text has no Latin letters.
 * @param only Limit the choice to these languages.
 */
export default function detect(text: string, only?: readonly Language[]): Result;
