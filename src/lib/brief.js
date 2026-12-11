export function composeBrief({ audience, benefit, market, objective, destination_page }) {
  const destination = (destination_page || "").trim();
  const who = (audience || "").trim() || "this buyer";
  const pitch = (benefit || "").trim() || "the benefit";
  const aim =
    objective === "awareness"
      ? `make ${pitch} known`
      : objective === "conversion"
        ? destination
          ? `drive visits to ${destination}`
          : "drive first purchases"
        : `drive visits to ${destination || "the comparison page"}`;
  return `Reach ${who} in ${market} and ${aim}.`;
}