//! The dictionary: loading, lookup, search and filtering.

use std::collections::HashMap;
use std::sync::OnceLock;

use serde::{Deserialize, Serialize};

use crate::model::{is_han, reading_chars, Entry, Kind, Register, Sentiment};
use crate::pinyin;
use crate::user::{Status, UserData};

static EMBEDDED_ENTRIES: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/entries.json.deflate"));
static EMBEDDED_THEMES: &str = include_str!("../../data/themes.json");

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Theme {
    pub id: String,
    pub en: String,
    pub zh: String,
    /// Broad theme this detailed theme belongs to. `None` for the broad themes themselves.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub group: Option<String>,
}

/// Pre-computed search keys for one entry.
#[derive(Debug, Clone)]
struct Keys {
    chars: Vec<char>,
    pinyin_toned: String,
    /// The pinyin with 一 and 不 in their dictionary tones (yī, bù) when the entry shows their spoken tone
    /// changes (bú lìn cì jiào), so tone-number searches like bu4lin4 still find it.
    pinyin_citation: Option<String>,
    pinyin_plain: String,
    initials: String,
    /// Variant forms: their characters, and their pinyin when it can be worked out
    /// from the main form (same characters in another order, or a shortening).
    variants: Vec<(Vec<char>, Option<String>)>,
    english_words: Vec<String>,
    english_text: String,
    /// How often the expression (or one of its forms) occurs in the THUOCL corpus; 0 when it isn't listed.
    /// Orders entries within a star tier, most common first.
    corpus_count: u32,
}

/// Corpus counts from THUOCL's idiom list (`word<TAB>count` per line).
fn corpus_counts() -> HashMap<&'static str, u32> {
    include_str!("../../data/source/thuocl/THUOCL_chengyu.txt")
        .lines()
        .filter_map(|l| {
            let (w, n) = l.split_once('\t')?;
            Some((w.trim(), n.trim().parse().ok()?))
        })
        .collect()
}

pub struct Dictionary {
    entries: Vec<Entry>,
    keys: Vec<Keys>,
    by_id: HashMap<String, usize>,
    by_text: HashMap<String, usize>,
    pub themes: Vec<Theme>,
    /// Detailed theme id → its broad theme id.
    theme_group: HashMap<String, String>,
}

/// Overlapping filters. An empty list means "no restriction".
/// Within one list values are OR-ed; different lists are AND-ed.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Filters {
    pub kinds: Vec<Kind>,
    pub themes: Vec<String>,
    /// Require every selected theme instead of any.
    pub themes_all: bool,
    /// Character counts. `8` means "8 or more".
    pub lengths: Vec<usize>,
    pub structures: Vec<String>,
    pub frequencies: Vec<u8>,
    pub sentiments: Vec<Sentiment>,
    pub registers: Vec<Register>,
    pub statuses: Vec<Status>,
    pub favourites_only: bool,
    /// The learner's own tags: entries carrying any of them.
    pub my_tags: Vec<String>,
    pub has_origin: bool,
    /// Only modern coinages and borrowings.
    pub modern_only: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum MatchKind {
    All,
    Text,
    Pinyin,
    English,
    ChineseMeaning,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Hit {
    pub index: usize,
    pub score: u32,
    pub matched: MatchKind,
}

const STOPWORDS: &[&str] = &["a", "an", "the", "to", "of", "and", "or", "in", "on", "for", "with", "is", "be", "by"];

fn english_words(s: &str) -> Vec<String> {
    s.to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|w| !w.is_empty() && !STOPWORDS.contains(w))
        .map(str::to_string)
        .collect()
}

/// Levenshtein distance, capped for speed: returns `max + 1` once exceeded.
fn edit_distance(a: &str, b: &str, max: usize) -> usize {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    if a.len().abs_diff(b.len()) > max {
        return max + 1;
    }
    let mut prev: Vec<usize> = (0..=b.len()).collect();
    for i in 1..=a.len() {
        let mut cur = vec![i; b.len() + 1];
        for j in 1..=b.len() {
            let cost = usize::from(a[i - 1] != b[j - 1]);
            cur[j] = (prev[j] + 1).min(cur[j - 1] + 1).min(prev[j - 1] + cost);
        }
        if cur.iter().min().copied().unwrap_or(0) > max {
            return max + 1;
        }
        prev = cur;
    }
    prev[b.len()]
}

fn word_matches(query: &str, word: &str) -> bool {
    word == query
        || (query.len() >= 4 && word.starts_with(query))
        || (query.len() >= 5 && edit_distance(query, word, 1) <= 1)
}

impl Dictionary {
    /// The dictionary built into the app.
    pub fn embedded() -> Self {
        let json = miniz_oxide::inflate::decompress_to_vec(EMBEDDED_ENTRIES).expect("embedded entries are corrupt");
        let entries: Vec<Entry> = serde_json::from_slice(&json).expect("embedded entries are invalid");
        let themes: Vec<Theme> =
            serde_json::from_str(EMBEDDED_THEMES).expect("embedded themes are invalid");
        Self::new(entries, themes)
    }

    pub fn new(entries: Vec<Entry>, themes: Vec<Theme>) -> Self {
        let counts = corpus_counts();
        let keys = entries
            .iter()
            .map(|e| {
                let english_text = format!(
                    "{} {} {} {}",
                    e.literal.replace('·', " "),
                    e.natural,
                    e.meaning.en,
                    e.equivalents.join(" ")
                )
                .to_lowercase();
                let syllables = pinyin::syllables(&e.pinyin);
                let reading: HashMap<char, &str> =
                    e.chars().into_iter().zip(syllables.iter().map(|s| s.as_str())).rev().collect();
                let variants = e
                    .variants
                    .iter()
                    .map(|v| {
                        let chars = reading_chars(v);
                        let py: Option<Vec<&str>> = chars.iter().map(|c| reading.get(c).copied()).collect();
                        (chars, py.map(|p| pinyin::compact(&p.join(" "))))
                    })
                    .collect();
                Keys {
                    variants,
                    chars: e.chars(),
                    pinyin_toned: pinyin::compact(&e.pinyin),
                    pinyin_citation: citation_pinyin(e),
                    pinyin_plain: pinyin::strip_tones(&pinyin::compact(&e.pinyin)),
                    initials: pinyin::initials(&e.pinyin),
                    english_words: english_words(&english_text),
                    english_text,
                    corpus_count: std::iter::once(&e.text)
                        .chain(e.variants.iter())
                        .filter_map(|f| counts.get(f.as_str()).copied())
                        .max()
                        .unwrap_or(0),
                }
            })
            .collect();
        let by_id = entries.iter().enumerate().map(|(i, e)| (e.id.clone(), i)).collect();
        // Variants resolve to their entry too; a main form always wins over a variant.
        let mut by_text: HashMap<String, usize> = HashMap::new();
        for (i, e) in entries.iter().enumerate() {
            for v in &e.variants {
                by_text.entry(v.clone()).or_insert(i);
            }
        }
        for (i, e) in entries.iter().enumerate() {
            by_text.insert(e.text.clone(), i);
        }
        let theme_group = themes
            .iter()
            .filter_map(|t| t.group.clone().map(|g| (t.id.clone(), g)))
            .collect();
        Dictionary { entries, keys, by_id, by_text, themes, theme_group }
    }

    pub fn entries(&self) -> &[Entry] {
        &self.entries
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    pub fn get(&self, id: &str) -> Option<&Entry> {
        self.by_id.get(id).map(|&i| &self.entries[i])
    }

    pub fn by_text(&self, text: &str) -> Option<&Entry> {
        self.by_text.get(text).map(|&i| &self.entries[i])
    }

    /// What a player typed, resolved to an entry and the form they used (headword or variant): spaces,
    /// quotes and end punctuation are ignored, and traditional characters are tried as simplified.
    pub fn resolve_typed(&self, typed: &str) -> Option<(&Entry, String)> {
        let cleaned: String = typed
            .trim()
            .chars()
            .filter(|c| !c.is_whitespace() && !"\"'“”‘’「」『』《》〈〉。．.!！?？、;；:：".contains(*c))
            .collect();
        let cleaned = cleaned.trim_end_matches(['，', ',']).to_string();
        [cleaned.clone(), to_simplified(&cleaned)]
            .into_iter()
            .find_map(|t| self.by_text(&t).map(|e| (e, t)))
    }

    /// Split `text` into plain runs and runs that are (forms of) dictionary
    /// entries, longest match first. Entries in `exclude` are left as plain text.
    pub fn link_text(&self, text: &str, exclude: &[String]) -> Vec<(String, Option<&Entry>)> {
        const MIN: usize = 3;
        const MAX: usize = 12;
        let chars: Vec<char> = text.chars().collect();
        let mut out: Vec<(String, Option<&Entry>)> = Vec::new();
        let mut plain = String::new();
        let mut i = 0;
        while i < chars.len() {
            let found = (MIN..=MAX.min(chars.len() - i)).rev().find_map(|n| {
                let cand: String = chars[i..i + n].iter().collect();
                self.by_text(&cand).filter(|e| !exclude.contains(&e.id)).map(|e| (n, cand, e))
            });
            match found {
                Some((n, cand, e)) => {
                    if !plain.is_empty() {
                        out.push((std::mem::take(&mut plain), None));
                    }
                    out.push((cand, Some(e)));
                    i += n;
                }
                None => {
                    plain.push(chars[i]);
                    i += 1;
                }
            }
        }
        if !plain.is_empty() {
            out.push((plain, None));
        }
        out
    }

    /// Is the entry tagged with `theme`, either directly or through one of
    /// that broad theme's detailed themes?
    pub fn has_theme(&self, e: &Entry, theme: &str) -> bool {
        e.themes.iter().any(|t| t == theme || self.theme_group.get(t).is_some_and(|g| g == theme))
    }

    /// Does the entry pass every filter?
    pub fn matches(&self, e: &Entry, f: &Filters, user: &UserData) -> bool {
        let any_or_empty = |list_empty: bool, hit: bool| list_empty || hit;
        let len = e.length();
        any_or_empty(f.kinds.is_empty(), f.kinds.contains(&e.kind))
            && (f.themes.is_empty()
                || if f.themes_all {
                    f.themes.iter().all(|t| self.has_theme(e, t))
                } else {
                    f.themes.iter().any(|t| self.has_theme(e, t))
                })
            && any_or_empty(
                f.lengths.is_empty(),
                f.lengths.iter().any(|&l| l == len || (l >= 8 && len >= 8)),
            )
            && any_or_empty(
                f.structures.is_empty(),
                e.structure().is_some_and(|s| f.structures.contains(&s)),
            )
            && any_or_empty(f.frequencies.is_empty(), f.frequencies.contains(&e.frequency))
            && any_or_empty(f.sentiments.is_empty(), f.sentiments.contains(&e.sentiment))
            && any_or_empty(f.registers.is_empty(), f.registers.contains(&e.register))
            && any_or_empty(f.statuses.is_empty(), f.statuses.contains(&user.status(&e.id)))
            && (!f.favourites_only || user.favourites.contains(&e.id))
            && (f.my_tags.is_empty() || f.my_tags.iter().any(|t| user.tags.get(t).is_some_and(|ids| ids.contains(&e.id))))
            && (!f.has_origin || e.origin.is_some())
            && (!f.modern_only || e.modern.is_some())
    }

    /// Score one entry against a query. `None` means no match.
    fn score(&self, i: usize, query: &str) -> Option<(u32, MatchKind)> {
        let e = &self.entries[i];
        let k = &self.keys[i];
        let mut best: Option<(u32, MatchKind)> = None;
        let mut consider = |score: u32, kind: MatchKind| {
            if score > 0 && best.is_none_or(|(s, _)| score > s) {
                best = Some((score, kind));
            }
        };

        let han: Vec<char> = query.chars().filter(|c| is_han(*c)).collect();
        if !han.is_empty() {
            let q: String = han.iter().collect();
            // The main form, then variants (scored a little lower).
            let forms = std::iter::once((&k.chars, 0)).chain(k.variants.iter().map(|(c, _)| (c, 2)));
            for (chars, penalty) in forms {
                let text: String = chars.iter().collect();
                if text == q {
                    consider(100 - penalty, MatchKind::Text);
                } else if text.starts_with(&q) {
                    consider(90 - penalty, MatchKind::Text);
                } else if text.contains(&q) {
                    consider(80 - penalty, MatchKind::Text);
                } else {
                    // Fuzzy: characters in any position / order.
                    let present = han.iter().filter(|c| chars.contains(c)).count();
                    if present == han.len() {
                        consider(60 - penalty, MatchKind::Text);
                    } else if han.len() >= 2 && present * 2 >= han.len() {
                        consider((30 * present / han.len()) as u32, MatchKind::Text);
                    }
                }
            }
            if e.meaning.zh.contains(&q) {
                consider(35, MatchKind::ChineseMeaning);
            }
            return best;
        }

        // Pinyin (toned, toneless, numbered, or a mix: a syllable typed without a tone
        // matches any tone, one typed with a tone must match it).
        let q = pinyin::compact(&pinyin::normalize_v(query));
        if !q.is_empty() {
            let toned = pinyin::has_tone_marks(&q);
            let needle: Vec<char> = q.chars().collect();
            let n = needle.len();
            let mut close = false;
            for hay in std::iter::once(&k.pinyin_toned).chain(k.pinyin_citation.as_ref()) {
                let hay: Vec<char> = hay.chars().collect();
                if pinyin::tone_tolerant_eq(&needle, &hay) {
                    consider(95, MatchKind::Pinyin);
                    close = true;
                } else if n >= 2 && hay.len() >= n && pinyin::tone_tolerant_eq(&needle, &hay[..n]) {
                    consider(85, MatchKind::Pinyin);
                    close = true;
                } else if n >= 3 && hay.windows(n).any(|w| pinyin::tone_tolerant_eq(&needle, w)) {
                    consider(70, MatchKind::Pinyin);
                    close = true;
                }
            }
            if close {
            } else if n >= 6 && edit_distance(&pinyin::strip_tones(&q), &k.pinyin_plain, 2) <= 2 {
                consider(40, MatchKind::Pinyin);
            }
            if !toned && n >= 3 && pinyin::strip_tones(&q) == k.initials {
                consider(65, MatchKind::Pinyin);
            }
            for v in k.variants.iter().filter_map(|(_, p)| p.as_ref()) {
                let hay: Vec<char> = v.chars().collect();
                if pinyin::tone_tolerant_eq(&needle, &hay) {
                    consider(93, MatchKind::Pinyin);
                } else if n >= 2 && hay.len() >= n && pinyin::tone_tolerant_eq(&needle, &hay[..n]) {
                    consider(83, MatchKind::Pinyin);
                }
            }
        }

        // English.
        let words = english_words(query);
        if !words.is_empty() {
            let hits = words
                .iter()
                .filter(|w| k.english_words.iter().any(|ew| word_matches(w, ew)))
                .count();
            if hits == words.len() {
                let phrase = query.trim().to_lowercase();
                let bonus = if words.len() > 1 && k.english_text.contains(&phrase) { 10 } else { 0 };
                consider(50 + bonus, MatchKind::English);
            } else if words.len() >= 2 && hits * 2 >= words.len() {
                consider((25 * hits / words.len()) as u32, MatchKind::English);
            }
        }
        best
    }

    /// Search and filter. An empty query lists everything that passes the filters,
    /// most common first. Traditional characters also find the simplified entry.
    pub fn search(&self, query: &str, filters: &Filters, user: &UserData) -> Vec<Hit> {
        let query = query.trim();
        let simplified = to_simplified(query);
        let alt = (simplified != query).then_some(simplified.as_str());
        let mut hits: Vec<Hit> = (0..self.entries.len())
            .filter(|&i| self.matches(&self.entries[i], filters, user))
            .filter_map(|i| {
                if query.is_empty() {
                    Some(Hit { index: i, score: 0, matched: MatchKind::All })
                } else {
                    let s = self.score(i, query);
                    let s = match (s, alt.and_then(|q| self.score(i, q))) {
                        (Some(a), Some(b)) => Some(if b.0 > a.0 { b } else { a }),
                        (a, b) => a.or(b),
                    };
                    s.map(|(score, matched)| Hit { index: i, score, matched })
                }
            })
            .collect();
        hits.sort_by(|a, b| {
            let (ea, eb) = (&self.entries[a.index], &self.entries[b.index]);
            b.score
                .cmp(&a.score)
                .then(ea.frequency.cmp(&eb.frequency))
                // Browsing (no query): most common first within a star tier. Search results keep their own
                // tie order until search ranking itself is reworked.
                .then_with(|| match (a.matched, b.matched) {
                    (MatchKind::All, MatchKind::All) => self.keys[b.index].corpus_count.cmp(&self.keys[a.index].corpus_count),
                    _ => std::cmp::Ordering::Equal,
                })
                .then_with(|| self.keys[a.index].pinyin_plain.cmp(&self.keys[b.index].pinyin_plain))
        });
        hits
    }

    /// Plain toneless syllables of an entry, e.g. `["hua", "she", "tian", "zu"]`.
    pub fn plain_syllables(&self, e: &Entry) -> Vec<String> {
        pinyin::syllables(&e.pinyin).iter().map(|s| pinyin::strip_tones(s)).collect()
    }
}

/// The entry's pinyin with 一/不 put back to yī/bù where the spoken tone change is written; `None` if none is.
fn citation_pinyin(e: &Entry) -> Option<String> {
    let chars = e.chars();
    let syls = pinyin::syllables(&e.pinyin);
    if syls.len() != chars.len() {
        return None;
    }
    let mut changed = false;
    let out: Vec<String> = chars
        .iter()
        .zip(syls.iter())
        .map(|(c, s)| match (c, s.as_str()) {
            ('不', "bú") => { changed = true; "bù".to_string() }
            ('一', "yí" | "yì") => { changed = true; "yī".to_string() }
            _ => s.clone(),
        })
        .collect();
    changed.then(|| pinyin::compact(&out.join(" ")))
}

/// Traditional → simplified, character by character (OpenCC's table; see `t2s.txt`).
pub(crate) fn to_simplified(s: &str) -> String {
    static TABLE: OnceLock<HashMap<char, char>> = OnceLock::new();
    let table = TABLE.get_or_init(|| {
        include_str!("t2s.txt")
            .lines()
            .filter(|l| !l.starts_with('#'))
            .filter_map(|l| {
                let mut c = l.chars();
                Some((c.next()?, c.next()?))
            })
            .collect()
    });
    s.chars().map(|c| *table.get(&c).unwrap_or(&c)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn dict() -> Dictionary {
        Dictionary::embedded()
    }

    fn top(d: &Dictionary, q: &str) -> String {
        let hits = d.search(q, &Filters::default(), &UserData::default());
        d.entries()[hits.first().expect("no hits").index].text.clone()
    }

    #[test]
    fn variants_resolve_to_their_entry() {
        let d = dict();
        assert_eq!(d.by_text("青山绿水").unwrap().text, "绿水青山");
        assert_eq!(d.by_text("莫明其妙").unwrap().text, "莫名其妙");
        assert_eq!(top(&d, "青山绿水"), "绿水青山");
        assert_eq!(top(&d, "名符其实"), "名副其实");
        // Pinyin of a reordered variant is worked out from the main form.
        assert_eq!(top(&d, "qingshanlvshui"), "绿水青山");
        assert_eq!(top(&d, "绿水青山"), "绿水青山");
    }

    #[test]
    fn traditional_characters_find_the_entry() {
        let d = dict();
        assert_eq!(top(&d, "一語成讖"), "一语成谶");
        assert_eq!(top(&d, "畫蛇添足"), "画蛇添足");
    }

    #[test]
    fn spoken_tone_changes_still_match_dictionary_tones() {
        let d = dict();
        assert_eq!(top(&d, "bu4lin4ci4jiao4"), "不吝赐教");
        assert_eq!(top(&d, "bu2lin4ci4jiao4"), "不吝赐教");
        assert_eq!(top(&d, "yi1xin1yi1yi4"), "一心一意");
    }

    #[test]
    fn most_common_first_within_a_tier() {
        let d = dict();
        let f = Filters { frequencies: vec![1], ..Default::default() };
        let hits = d.search("", &f, &UserData::default());
        let counts: Vec<u32> = hits.iter().take(50).map(|h| d.keys[h.index].corpus_count).collect();
        assert!(counts.windows(2).all(|w| w[0] >= w[1]), "★★★ entries come most common first");
        assert!(counts[0] > 10_000);
    }

    #[test]
    fn embedded_data_loads() {
        let d = dict();
        assert!(d.len() >= 20);
        assert!(!d.themes.is_empty());
    }

    #[test]
    fn searches_by_characters() {
        let d = dict();
        assert_eq!(top(&d, "画蛇添足"), "画蛇添足");
        assert_eq!(top(&d, "蛇添"), "画蛇添足");
        // Any order / position.
        assert_eq!(top(&d, "添蛇"), "画蛇添足");
    }

    #[test]
    fn searches_by_pinyin_in_every_form() {
        let d = dict();
        for q in ["huà shé tiān zú", "hua she tian zu", "huashetianzu", "hua4 she2 tian1 zu2", "hua she", "hstz"] {
            assert_eq!(top(&d, q), "画蛇添足", "query {q:?}");
        }
        // Small typo.
        assert_eq!(top(&d, "huashetainzu"), "画蛇添足");
    }

    #[test]
    fn partly_toned_and_v_queries_work() {
        let d = dict();
        assert_eq!(top(&d, "hua4 she"), "画蛇添足");
        assert_eq!(top(&d, "huà she"), "画蛇添足");
        assert_eq!(top(&d, "yi jv liang de"), "一举两得");
        assert_eq!(top(&d, "yi jv"), "一举两得");
    }

    #[test]
    fn short_english_prefixes_do_not_match() {
        let d = dict();
        // "man" must not match words like "many"/"manage" by prefix.
        let hits = d.search("man", &Filters::default(), &UserData::default());
        for h in hits {
            let e = &d.entries()[h.index];
            let words = english_words(&format!("{} {} {} {}", e.literal, e.natural, e.meaning.en, e.equivalents.join(" ")));
            assert!(words.iter().any(|w| w == "man" || edit_distance("man", w, 0) == 0) || h.matched != MatchKind::English, "{}", e.text);
        }
    }

    #[test]
    fn toned_queries_respect_tones() {
        let d = dict();
        let hits = d.search("huā shé", &Filters::default(), &UserData::default());
        assert!(hits.iter().all(|h| d.entries()[h.index].text != "画蛇添足"));
    }

    #[test]
    fn searches_by_english() {
        let d = dict();
        assert_eq!(top(&d, "snake feet"), "画蛇添足");
        // English equivalents are searchable too.
        assert_eq!(top(&d, "gild the lily"), "画蛇添足");
        assert_eq!(top(&d, "blessing in disguise"), "塞翁失马");
        // Typo tolerance.
        assert_eq!(top(&d, "blesing disguise"), "塞翁失马");
    }

    #[test]
    fn filters_overlap() {
        let d = dict();
        let u = UserData::default();
        let f = Filters { kinds: vec![Kind::Chengyu], themes: vec!["animals".into()], ..Default::default() };
        let hits = d.search("", &f, &u);
        assert!(!hits.is_empty());
        for h in &hits {
            let e = &d.entries()[h.index];
            assert_eq!(e.kind, Kind::Chengyu);
            assert!(d.has_theme(e, "animals"));
        }
        let f = Filters { lengths: vec![3], ..Default::default() };
        assert!(d.search("", &f, &u).iter().all(|h| d.entries()[h.index].length() == 3));
        let f = Filters { structures: vec!["ABAC".into()], ..Default::default() };
        assert!(d.search("", &f, &u).iter().any(|h| d.entries()[h.index].text == "自由自在"));
    }

    #[test]
    fn broad_theme_includes_detailed_themes() {
        let themes = vec![
            Theme { id: "animals".into(), en: "Animals".into(), zh: "动物".into(), group: None },
            Theme { id: "fables".into(), en: "Fables".into(), zh: "寓言".into(), group: Some("animals".into()) },
        ];
        let mut e = Dictionary::embedded().entries()[0].clone();
        e.themes = vec!["fables".into()];
        let d = Dictionary::new(vec![e], themes);
        let u = UserData::default();
        let by = |t: &str| d.search("", &Filters { themes: vec![t.into()], ..Default::default() }, &u).len();
        assert_eq!(by("animals"), 1);
        assert_eq!(by("fables"), 1);
        assert_eq!(by("other"), 0);
    }

    #[test]
    fn empty_query_lists_common_first() {
        let d = dict();
        let hits = d.search("", &Filters::default(), &UserData::default());
        assert_eq!(hits.len(), d.len());
        let freqs: Vec<u8> = hits.iter().map(|h| d.entries()[h.index].frequency).collect();
        assert!(freqs.windows(2).all(|w| w[0] <= w[1]));
    }

    #[test]
    fn edit_distance_works() {
        assert_eq!(edit_distance("kitten", "sitting", 5), 3);
        assert_eq!(edit_distance("abc", "abc", 1), 0);
        assert!(edit_distance("abc", "xyzxyz", 1) > 1);
    }
}
