import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "./tokens.css";
import "./stitch.css";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main id="content" className="st-page st-page-narrow">
          <header className="st-ed-head">
            <div className="st-ed-head-left">
              <h1>Page not found</h1>
              <p className="st-ed-meta">
                This address is not part of No Money.
              </p>
            </div>
          </header>
          <div>
            <a className="st-btn st-btn-primary" href="/money">
              Go to No Money
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
