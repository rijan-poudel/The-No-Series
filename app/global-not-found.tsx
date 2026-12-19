import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/noto-sans-devanagari";
import "./tokens.css";
import "./styles.css";

// Shown when the address has no language prefix the site knows, such as
// /fr/money. It sits outside the locale layout and so brings its own document
// and offers both languages rather than guessing one.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main id="content" className="container editorial">
          <h1>Page not found · पृष्ठ भेटिएन</h1>
          <p lang="en">
            This address is not part of No. 01 — Money.{" "}
            <a className="inline-link" href="/en/money">
              Go to the English homepage
            </a>
            .
          </p>
          <p lang="ne">
            यो ठेगाना नो. ०१ — पैसाको भाग होइन।{" "}
            <a className="inline-link" href="/ne/money" lang="ne" hrefLang="ne">
              नेपाली मुख्य पृष्ठमा जानुहोस्
            </a>
            ।
          </p>
        </main>
      </body>
    </html>
  );
}
