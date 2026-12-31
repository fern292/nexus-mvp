/** What someone wrote about one coin, as the browser gets it. */
export interface CoinNotes {
  contract: string;
  name: string;
  text: string;
  /** What would make them sell. */
  sellWhen: string | null;
  remindAt: string | null;
}
