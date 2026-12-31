/** One of the situations someone can pick on a page, with what to do then. */
export interface Case {
  id: string;
  /** In English, which is also the key of each translation. As are the texts below. */
  text: string;
  /** How bad it is. */
  tone: "good" | "careful" | "stop";
  title: string;
  answer: string;
  steps: string[];
  link?: { href: string; label: string };
  /** Pages of others that explain it, by name. */
  sources?: Array<{ name: string; url: string }>;
}

/** Everything of a list that needs a translation. */
export const caseTexts = (cases: Case[]) =>
  cases.flatMap((c) => [c.text, c.title, c.answer, ...c.steps, ...(c.link ? [c.link.label] : [])]);
