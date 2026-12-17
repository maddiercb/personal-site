// What's written in the notebook: which page it's open to, and your notes
// on each mystery powder. Plain data, no Phaser. It lives as long as the
// scene, so closing the notebook keeps your notes; restarting (R) clears
// them.

// The things you can note about a powder: one column each in the table.
export const NOTE_FIELDS = ["flame", "ph", "water", "acid", "guess"] as const;
export type NoteField = (typeof NOTE_FIELDS)[number];

// One powder's row. Each note is one of that column's choices (see
// objects/Notebook.ts), or null while it's blank.
export type PowderNotes = Record<NoteField, string | null>;

export const NOTEBOOK_PAGES = 2;

// What checking an answer said: right (locked in from then on) or wrong
// (marked until you touch that answer again).
export type AnswerMark = "right" | "wrong";

export class NotebookModel {
  page = 0;
  // By mystery label: "A", "B", …
  readonly rows = new Map<string, PowderNotes>();
  // The last check's result for each answer that's been checked, by label.
  readonly marks = new Map<string, AnswerMark>();

  // `answers`: the name of the powder each label really is, in the same
  // order as `labels`.
  constructor(
    labels: string[],
    private readonly answers: string[],
  ) {
    for (const label of labels) {
      this.rows.set(label, { flame: null, ph: null, water: null, acid: null, guess: null });
    }
  }

  // Check every answer that's filled in. Right ones lock in; wrong ones
  // get marked. Blank ones are skipped. Returns how many of each.
  check() {
    let right = 0;
    let wrong = 0;
    [...this.rows].forEach(([label, notes], i) => {
      if (notes.guess === null) return;
      const mark = notes.guess === this.answers[i] ? "right" : "wrong";
      this.marks.set(label, mark);
      if (mark === "right") right++;
      else wrong++;
    });
    return { right, wrong };
  }

  // A right answer, checked: it can't be changed any more.
  locked(label: string) {
    return this.marks.get(label) === "right";
  }

  // Touching a wrong answer clears its mark, whether or not it changes.
  clearWrong(label: string) {
    if (this.marks.get(label) === "wrong") this.marks.delete(label);
  }

  get hasNext() {
    return this.page < NOTEBOOK_PAGES - 1;
  }

  get hasPrevious() {
    return this.page > 0;
  }

  turn(by: 1 | -1) {
    this.page = Math.min(NOTEBOOK_PAGES - 1, Math.max(0, this.page + by));
  }

  // Write a note, or erase it with null. A locked-in answer stays.
  write(label: string, field: NoteField, value: string | null) {
    const row = this.rows.get(label);
    if (!row || (field === "guess" && this.locked(label))) return;
    row[field] = value;
  }
}
