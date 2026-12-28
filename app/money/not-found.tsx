import {
  EditorialHeader,
  StitchLinkAction,
  StitchPage,
} from "../../src/ui/stitch-primitives";

export default function MoneyNotFound() {
  return (
    <StitchPage backHref="/money" narrow>
      <EditorialHeader
        title="Page not found"
        meta="That comparison or bank page does not exist."
      />
      <div>
        <StitchLinkAction href="/money" variant="primary" size="sm">
          Go to No Money
        </StitchLinkAction>
      </div>
    </StitchPage>
  );
}
