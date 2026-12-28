"use client";

import {
  EditorialHeader,
  StitchButton,
  StitchLinkAction,
  StitchPage,
} from "../../src/ui/stitch-primitives";

export default function MoneyError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StitchPage backHref="/money" narrow>
      <EditorialHeader
        title="Something went wrong"
        meta="We could not load this page right now. Try again or return to No Money."
      />
      <div className="st-inline-links">
        <StitchButton type="button" variant="primary" size="sm" onClick={reset}>
          Try again
        </StitchButton>
        <StitchLinkAction href="/money" variant="surface" size="sm">
          Back to No Money
        </StitchLinkAction>
      </div>
    </StitchPage>
  );
}
