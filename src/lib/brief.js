export function composeBrief({ audience, benefit, market, objective, destination_page }) {
  const destination = (destination_page || "").trim();
  const aim =
    objective === "awareness"
      ? `make ${benefit} known`
      : objective === "conversion"
        ? destination
          ? `drive visits to ${destination}`
          : "drive first purchases"
        : `drive visits to ${destination || "the comparison page"}`;
  return `Reach ${audience} in ${market} and ${aim}.`;
}