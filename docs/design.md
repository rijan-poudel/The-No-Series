# Money design direction

The site is a bilingual editorial guide to Nepal banking products. Start with search and four product shortcuts. Show one practical catch on the category page. Ask only which comparison matters. After the reader chooses, show the strongest verified option for that criterion, its conditions and its catch. Put alternatives, official evidence and methodology behind separate disclosures or links.

## Visual language

Use No blue `#3F31D9` and its light tints as the only chromatic accents. Keep surfaces neutral, headings in Plus Jakarta Sans or Noto Sans Devanagari, and tabular numbers aligned. Use spacing and alternating neutral surfaces. Skip decorative arrows and divider lines. Use short labels with product symbols and give every icon control an accessible name. Provide a white focus ring on blue and a blue ring on white.

Labels use the page typeface in both scripts. Plus Jakarta Sans has a 0.17em word space, so the English root opens it by 0.06em to match Noto Sans Devanagari and keep amounts such as "NPR 10,000.00" from reading as joined. The homepage shows one badge above its question. Each shortcut carries a category stamp, a drawing, a title and one action. Results pages show the category row, the title and the answer. The term and payout pills and the answer card carry the conditions, so no eyebrow repeats them. The answer card is one stack in both scripts: badge, bank, figure, conditions, catch, actions. Charts are HTML rows on a shared grid. Bank names wrap instead of truncating, and under 640 pixels each bar drops below its bank and value. The category row scrolls as one line on narrow screens. A return link appears on source, report, branch and bank profile pages only.

A page says each thing once. Reference lists that most visits do not need sit in closed disclosures under their own heading, so a link to the section still lands on something visible: the bank-by-bank rule tables and grievance directory on the problems guide, the coverage matrix, a bank's other published terms and official links, and the tool catalogue and prompts on the developer page. A cost check shows a result only after it has been run, beside its form, with one fact per row. On the everyday fee estimator the answer card and its form share the two-column top fold once there is an answer. A chart header is one line, the average and the number of banks, because the answer card already carries the best value. A result row repeats neither its check date nor its payout note. In a two-bank table a fee cell is the amount, the event and one short link to its source section, and each dated source is listed once per bank in the sources row. A branch list names a bank once for each run of its rows. Longer lists open with five or six rows. Every page that shows figures from a demonstration build carries the fictional-data notice: the four product pages, the two-bank comparison and bank profiles.

## Editorial rules

- Fixed deposits compare the advertised annual rate at the selected term and payout schedule for personal NPR deposits. Show the qualifying deposit band with each pick. Readers never submit a deposit amount. These rankings answer a rate question and do not estimate earnings.
- Dollar cards compare one chosen flat NPR fee for the selected card type. Show any required bank account. Withhold ranking for missing or amount-dependent fees. Each result concerns that fee only. Lists rank by value: equal values share a rank and the lead, a list that ranks nothing shows no rank marker, and fees of different events or channels are not ranked against each other. A published card fee compares within its unit, and a published zero leads. The source disclosure includes the official bank link when the pick has a reviewed institution URL. Coverage remains available in the footer.
- Open the first source disclosure to see evidence for the chosen rate or fee and the catch. Keep eligibility and other supporting terms under a second disclosure. Ties share the lead. Show the first two runners-up and fold any remaining alternatives. Shared verification excludes revoked, stale, conflicting and unsupported records. Empty coverage has no pick.
- Old browser comparison URLs lead to the category guide. The existing comparison API and local calculation commands remain available for internal verification and existing callers.

## Task-first navigation

The homepage opens with a bank and fee finder. A receipt shows one published fee, the event, the minimum when available and the catch. Select a matching event directly, inspect the edition or open the source. Two bank selectors sit below the finder. Selecting a bank disables its counterpart in the other selector. Single-bank lookup, branch search and four product guides remain directly accessible. On inner pages a shared product navigation row follows the language switch. The directory uses one search field for both suggestions and list filtering. A bank profile leads with product fees and puts its registry details after the evidence.

## Tariff reading

Fixed-deposit results show sourced advertised rates inline when a reviewed pick is unavailable. The notice rate applies to the selected term. Payout and withdrawal terms still need separate confirmation.

The bilingual homepage introduces rates and fees together, then leads to a bank profile or a feature guide. The footer identifies editorial independence. The FD guide opens with early withdrawal, defaults to 12 months at maturity and states the verification window beside the action. Only ranked picks carry that assurance. Published notices and dated tariff readings retain their separate evidence labels. Page titles and descriptions follow the route and language. Review indexing at public launch.

The lead figure, bank name, applicable conditions and verification date appear together. The verification date is the oldest verification among the citations for that figure. Every demo card carries its own fictional-data label, including alternatives. Coverage and Methodology are in the footer, and the header language switch preserves the current route and query.

A lead card names the basis of its date: Checked when the page was read on the bank's site, Published when only the bank's document date is known, Effective for a rate notice. The date keeps the precision that was stated, so a month reads "Sept 2026" or "Shrawan 2082" and never a chosen day. Once the reading is older than its verification window the card adds its age in months, in full weight and in the site's neutral colours. An edition label is never printed as a check.

Result cards use lining figures and a smaller percent sign on the same baseline. Each demo card carries a short label with the full explanation in its title. The results section gives that explanation once in plain text.

Verification dates on Nepali cards use Bikram Sambat. The machine-readable date, evidence and freshness calculations retain the original Gregorian day. The pinned calendar converter accepts an ISO civil date, has no runtime dependencies and reports unsupported dates explicitly. Those dates display with a Gregorian label. The tests cross-check the start of Mangsir 2083 and the demo verification day against the [published calendar](https://nepcalendar.com/2083/mangsir/).

Compare banks in the masthead opens a two-bank worksheet in either language. Bank profiles preselect the first institution. Geographic coverage and published price observations are presented independently of reviewed product picks.

There is no separate Best by use page. The former `/best-for` address redirects to fixed-deposit results, and each product page opens with its strongest option for the reader's choice. The production empty state links to the relevant published notices and tariff breakdowns.
