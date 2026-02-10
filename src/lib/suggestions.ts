const PREFIXES = ["the", "its", "real", "official", "hey", "im"];
const SUFFIXES = ["live", "tv", "hq", "official", "stream", "plays"];

const SUBSTITUTIONS: Record<string, string> = {
  bad: "mad",
  bunny: "rabbit",
  gamer: "player",
  play: "stream",
  official: "real",
};

function splitWords(username: string): string[] {
  return username
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function generateCandidateSuggestions(username: string): string[] {
  const words = splitWords(username);
  const lower = words.join("").toLowerCase();

  const candidates = new Set<string>();

  for (const prefix of PREFIXES) {
    candidates.add(`${prefix}${lower}`);
  }

  for (const suffix of SUFFIXES) {
    candidates.add(`${lower}${suffix}`);
  }

  const replacedWords = words.map((word) => {
    const next = SUBSTITUTIONS[word.toLowerCase()];
    if (!next) return word;
    return word[0] === word[0]?.toUpperCase()
      ? next[0].toUpperCase() + next.slice(1)
      : next;
  });
  candidates.add(replacedWords.join(""));

  if (words.length > 1) {
    candidates.add(`${words[1]}${words[0]}${SUFFIXES[0]}`);
  }

  candidates.add(`the${words.join("")}`);
  candidates.add(`${words.join("")}Live`);

  return [...candidates]
    .map((candidate) => candidate.replace(/[^a-zA-Z0-9_]/g, ""))
    .map((candidate) => candidate.trim())
    .filter((candidate) => candidate.length >= 3)
    .slice(0, 18);
}
