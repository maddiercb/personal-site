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

export class NotebookModel {
  page = 0;
  // By mystery label: "A", "B", …
  readonly rows = new Map<string, PowderNotes>();

  constructor(labels: string[]) {
    for (const label of labels) {
      this.rows.set(label, { flame: null, ph: null, water: null, acid: null, guess: null });
    }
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

  // Write a note, or erase it with null.
  write(label: string, field: NoteField, value: string | null) {
    const row = this.rows.get(label);
    if (row) row[field] = value;
  }
}
