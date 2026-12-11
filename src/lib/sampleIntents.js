// The three intents named in the flow, so a new library is never empty.
export const SAMPLE_INTENTS = [
  {
    title: "Home-office heater: no-Wi-Fi voice control",
    persona: "Remote workers comparing heaters for a home office",
    buyer_stage: "comparing",
    visibility: "medium",
    product_features: "Voice control without Wi-Fi, no hub required",
    prompts:
      "best heater for a home office\nspace heater I can control by voice without wifi\nheater that works when the internet is down",
    suggested_messaging: "Control your heater with your voice. No Wi-Fi required.",
    search_volume: 2400,
    source: "Buyer Intent Library export",
    status: "new",
  },
  {
    title: "Apartment plugs: voice control, no hub",
    persona: "Renters with older apartments and patchy Wi-Fi",
    buyer_stage: "solution_aware",
    visibility: "low",
    product_features: "Smart plugs that answer to voice without a hub or cloud account",
    prompts:
      "smart plug that works without a hub\nvoice control plugs no wifi\nsmart plugs that keep working offline",
    suggested_messaging: "Voice control for your apartment. No hub, no cloud account.",
    search_volume: 1300,
    source: "Buyer Intent Library export",
    status: "new",
  },
  {
    title: "Senior-friendly voice fan: zero setup",
    persona: "Adult children buying a fan for a parent",
    buyer_stage: "problem_aware",
    visibility: "high",
    product_features: "A fan a parent can switch on by speaking, with no app or account",
    prompts:
      "fan my mother can turn on by talking to it\ncooling for elderly parents who hate apps\neasy fan no smartphone needed",
    suggested_messaging: "A fan they can simply ask for. No app, no account, no setup.",
    search_volume: 590,
    source: "Buyer Intent Library export",
    status: "new",
  },
];