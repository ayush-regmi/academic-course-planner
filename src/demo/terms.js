// The planner only offers terms that haven't started, so future terms are
// worked out from today's date. The list starts in 2026, where the demo
// students' course history is.
const FIRST_YEAR = 2026;
const SEASONS = [
  ["Intersession", "01-02"],
  ["Spring", "01-20"],
  ["Summer", "05-18"],
  ["Fall", "08-31"],
];

export function buildTerms(today = new Date()) {
  const terms = [];
  for (let year = FIRST_YEAR; year <= today.getFullYear() + 2; year += 1) {
    SEASONS.forEach(([season, day], index) => {
      terms.push({
        term_id: year * 10 + index,
        term_name: `${season} ${year}`,
        start_date: `${year}-${day}`,
        end_date: null,
      });
    });
  }
  return terms;
}

export function nextRegularTerm(terms, today = new Date()) {
  const now = today.toISOString().slice(0, 10);
  return terms.find((term) => term.start_date > now && /^(Spring|Fall)/.test(term.term_name));
}
