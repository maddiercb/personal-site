import Phaser from "phaser";
import { ellipse, line, poly, roundRect, type Pt } from "../art/ink";
import { phColor } from "../data/ph";
import { FLAME_COLORS, type Sample } from "../data/samples";
import {
  type NoteField,
  type NotebookModel,
} from "../model/NotebookModel";
import { HIGHLIGHT, INK } from "../palette";

const WIDTH = 1300;
const HEIGHT = 900;
const LEFT = -WIDTH / 2;
const TOP = -HEIGHT / 2;
const RIGHT = WIDTH / 2;
const BOTTOM = HEIGHT / 2;

// The reference page: lined paper.
const LINE_GAP = 46;
const FIRST_LINE = 120; // from the top of the page
const MARGIN = 110; // from the left edge

// The folded-over bottom corners you click to turn the page.
const CORNER = 90;

// Page 2: the table of notes, one row per mystery powder.
const TABLE_TOP = TOP + 130;
const HEADER_LINE = TOP + 210;

// Which page is which: your notes first, the reference list second.
const TABLE_PAGE = 0;
const LIST_PAGE = 1;

// The "check answers" button, above the answer column.
const CHECK_BUTTON = { x: LEFT + 970, y: TOP + 62, width: 250, height: 52 };

// Checked answers: a wash of green for right, red for wrong.
const RIGHT_MARK = 0x4caf50;
const WRONG_MARK = 0xe5484d;
const MARK_ALPHA = 0.32;

// The line between the tests and the answer column, heavier than the
// other rules.
const ANSWER_RULE = 0x5f7fb8;
const ROW_HEIGHT = 74;

const PAPER = 0xfbf8ee;
const PAPER_FOLD = 0xe9e2cc;
const RULE = 0xa9c4e8;
const MARGIN_RULE = 0xe8898f;
const HOVER = 0xfff1a8;
const PEN = "#2b2f4a";

const HANDWRITING = '"Hi Melody", "DynaPuff", system-ui, sans-serif';

// A choice you can write in a cell. `color`, if any, is drawn beside or
// behind the words: the flame's color, or the pH strip's.
type Choice = { value: string; color?: number | null };

// Each column of the table: where it is (x from the page's left edge) and
// the choices its picker offers, laid out `columns` across.
type Column = {
  field: NoteField;
  title: string;
  x: number;
  width: number;
  choices: Choice[];
  columns: number;
  choiceWidth: number;
  choiceHeight: number;
};

const LABEL_COLUMN = { x: 50, width: 90 };

function columnsFor(scioly: Sample[]): Column[] {
  return [
    {
      field: "flame", title: "Flame", x: 140, width: 230,
      choices: FLAME_COLORS.map((f) => ({ value: f.name, color: f.color })),
      columns: 3, choiceWidth: 200, choiceHeight: 60,
    },
    {
      field: "ph", title: "pH", x: 370, width: 150,
      choices: Array.from({ length: 15 }, (_, ph) => ({ value: `${ph}`, color: phColor(ph) })),
      columns: 5, choiceWidth: 80, choiceHeight: 60,
    },
    {
      field: "water", title: "In water", x: 520, width: 210,
      choices: [{ value: "dissolves" }, { value: "cloudy" }],
      columns: 2, choiceWidth: 190, choiceHeight: 60,
    },
    {
      field: "acid", title: "In HCl", x: 730, width: 200,
      choices: [{ value: "fizzes" }, { value: "no fizz" }],
      columns: 2, choiceWidth: 190, choiceHeight: 60,
    },
    {
      field: "guess", title: "It's…", x: 930, width: 330,
      choices: scioly.map((s) => ({ value: s.name })),
      columns: 3, choiceWidth: 330, choiceHeight: 48,
    },
  ];
}

const ERASE_HEIGHT = 50;
const PICKER_PAD = 16;

// A picker open over a cell: the choices for that cell, in a card.
type Picker = {
  label: string;
  column: Column;
  x: number;
  y: number;
  width: number;
  height: number;
  erase: boolean;
};

// What's under the pointer, in page coordinates.
type Target =
  | { kind: "next" | "previous" | "picker" | "check" }
  | { kind: "cell"; label: string; column: Column }
  | { kind: "choice"; value: string | null };

type Box = { x: number; y: number; width: number; height: number };

// The open notebook, centered on its (x, y): a spiral-bound page over the
// bench. Page 1 is a table for your notes on the mystery powders: click a
// cell to pick what to write in it, and "Check answers" to see which of
// your answers are right. Page 2 lists the Scioly powders for reference.
// Click a folded bottom corner to turn the page.
export class Notebook extends Phaser.GameObjects.Container {
  private readonly columns: Column[];
  private picker: Picker | null = null;
  private hover!: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly model: NotebookModel,
    private readonly scioly: Sample[],
  ) {
    super(scene, x, y);
    this.columns = columnsFor(scioly);
    this.render();

    // One hit area for the whole page. Clicks are sorted out by where they
    // land (targetAt), and they stay on the page instead of reaching the
    // backdrop behind it, which would close the notebook.
    this.setInteractive(
      new Phaser.Geom.Rectangle(LEFT, TOP - 16, WIDTH, HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    )
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          event.stopPropagation();
          this.click(pointer.worldX - this.x, pointer.worldY - this.y);
        },
      )
      .on("pointermove", (pointer: Phaser.Input.Pointer) =>
        this.drawHover(pointer.worldX - this.x, pointer.worldY - this.y),
      )
      .on("pointerout", () => this.hover.clear());

    scene.add.existing(this);
  }

  private click(x: number, y: number) {
    const target = this.targetAt(x, y);
    const picker = this.picker;
    if (target?.kind === "picker") return;
    if (target?.kind === "choice" && picker) {
      this.model.write(picker.label, picker.column.field, target.value);
      console.log(
        `Notebook: ${picker.label} ${picker.column.title} → ${target.value ?? "(erased)"}`,
      );
      this.picker = null;
    } else if (picker) {
      // Clicking off the picker puts it away. If that click was on another
      // cell, it opens that cell's picker instead.
      this.picker = null;
      if (target?.kind === "cell") this.picker = this.openCell(target.label, target.column);
    } else if (target?.kind === "next" || target?.kind === "previous") {
      this.model.turn(target.kind === "next" ? 1 : -1);
    } else if (target?.kind === "check") {
      const { right, wrong } = this.model.check();
      console.log(`Checked answers: ${right} right, ${wrong} wrong`);
    } else if (target?.kind === "cell") {
      this.picker = this.openCell(target.label, target.column);
    } else {
      return;
    }
    this.render();
    this.drawHover(x, y);
  }

  // The picker for a cell, when it's clicked. An answer that was checked
  // and right is locked in: no picker. One that was wrong loses its red
  // mark as soon as it's touched, even if it isn't changed.
  private openCell(label: string, column: Column) {
    if (column.field === "guess") {
      if (this.model.locked(label)) return null;
      this.model.clearWrong(label);
    }
    return this.pickerFor(label, column);
  }

  // What's at (x, y) on the page. An open picker is on top of everything.
  private targetAt(x: number, y: number): Target | null {
    const picker = this.picker;
    if (picker && inside(picker, x, y)) {
      const choice = this.choiceBoxes(picker).find((c) => inside(c.box, x, y));
      return choice ? { kind: "choice", value: choice.value } : { kind: "picker" };
    }
    if (this.model.hasNext && inCorner(x, y, 1)) return { kind: "next" };
    if (this.model.hasPrevious && inCorner(x, y, -1)) return { kind: "previous" };
    if (this.model.page !== TABLE_PAGE) return null;
    if (inside(CHECK_BUTTON, x, y)) return { kind: "check" };
    const row = Math.floor((y - HEADER_LINE) / ROW_HEIGHT);
    const label = [...this.model.rows.keys()][row];
    if (y < HEADER_LINE || !label) return null;
    const column = this.columns.find((c) => x >= LEFT + c.x && x < LEFT + c.x + c.width);
    return column ? { kind: "cell", label, column } : null;
  }

  // Redraw the whole page from the model.
  private render() {
    this.removeAll(true);
    const g = this.scene.add.graphics();
    this.add(g);
    this.drawPaper(g);
    if (this.model.page === LIST_PAGE) this.drawPowderList(g);
    else this.drawTable(g);
    this.drawFolds(g);
    this.write(`${this.model.page + 1}`, 0, BOTTOM - 24, 30, 0.5);

    this.hover = this.scene.add.graphics();
    this.add(this.hover);
    if (this.picker) this.drawPicker(this.picker);
  }

  // The paper, with its bottom corners cut off where there's a page to
  // turn to (drawFolds fills them in), and the spiral binding along the top.
  private drawPaper(g: Phaser.GameObjects.Graphics) {
    const next = this.model.hasNext;
    const previous = this.model.hasPrevious;
    const outline: Pt[] = [
      [LEFT, TOP],
      [RIGHT, TOP],
      ...(next ? ([[RIGHT, BOTTOM - CORNER], [RIGHT - CORNER, BOTTOM]] as Pt[]) : ([[RIGHT, BOTTOM]] as Pt[])),
      ...(previous ? ([[LEFT + CORNER, BOTTOM], [LEFT, BOTTOM - CORNER]] as Pt[]) : ([[LEFT, BOTTOM]] as Pt[])),
    ];
    poly(g, PAPER, outline, 6);

    for (let x = LEFT + 40; x < RIGHT - 20; x += 46) {
      ellipse(g, HIGHLIGHT, x, TOP, 16, 30, 4);
    }
    line(g, [[LEFT + 30, TOP + 14], [RIGHT - 30, TOP + 14]], 2);
  }

  // The folded-over corners, on top of the ruled lines.
  private drawFolds(g: Phaser.GameObjects.Graphics) {
    if (this.model.hasNext) poly(g, PAPER_FOLD, cornerFold(1), 4);
    if (this.model.hasPrevious) poly(g, PAPER_FOLD, cornerFold(-1), 4);
  }

  private drawPowderList(g: Phaser.GameObjects.Graphics) {
    for (let y = TOP + FIRST_LINE; y < BOTTOM - 20; y += LINE_GAP) {
      // Lines low enough to reach a folded corner stop short of it.
      const low = y > BOTTOM - CORNER;
      const start = low && this.model.hasPrevious ? LEFT + CORNER : LEFT + 8;
      const end = low && this.model.hasNext ? RIGHT - CORNER : RIGHT - 8;
      g.lineStyle(2, RULE, 1).lineBetween(start, y, end, y);
    }
    g.lineStyle(3, MARGIN_RULE, 1).lineBetween(LEFT + MARGIN, TOP + 50, LEFT + MARGIN, BOTTOM - 8);

    this.write("Powders", LEFT + MARGIN + 16, TOP + FIRST_LINE - 6, 52, 0, 1);
    this.scioly.forEach((sample, i) => {
      const lineY = TOP + FIRST_LINE + LINE_GAP * (i + 1);
      this.write(`${i + 1}.`, LEFT + 40, lineY - 6, 34, 0, 1);
      this.write(sample.name, LEFT + MARGIN + 16, lineY - 6, 34, 0, 1);
    });
  }

  private drawTable(g: Phaser.GameObjects.Graphics) {
    const labels = [...this.model.rows.keys()];
    const bottom = HEADER_LINE + labels.length * ROW_HEIGHT;
    this.write("Mystery powders", LEFT + LABEL_COLUMN.x, TOP + 100, 52, 0, 1);

    g.lineStyle(2, RULE, 1);
    for (let i = 0; i <= labels.length; i++) {
      const y = HEADER_LINE + i * ROW_HEIGHT;
      g.lineBetween(LEFT + LABEL_COLUMN.x, y, LEFT + 1260, y);
    }
    for (const column of this.columns) {
      if (column.field === "guess") g.lineStyle(6, ANSWER_RULE, 1);
      else g.lineStyle(2, RULE, 1);
      g.lineBetween(LEFT + column.x, TABLE_TOP, LEFT + column.x, bottom);
      this.write(column.title, LEFT + column.x + column.width / 2, HEADER_LINE - 14, 34, 0.5, 1);
    }

    // The check button, above the answer column.
    const b = CHECK_BUTTON;
    roundRect(g, 0xffffff, b.x, b.y, b.width, b.height, 12, 4);
    this.write("Check answers", b.x + b.width / 2, b.y + b.height / 2, 30, 0.5, 0.5);

    const answers = this.columns.find((c) => c.field === "guess")!;
    labels.forEach((label, i) => {
      const cy = HEADER_LINE + (i + 0.5) * ROW_HEIGHT;
      const mark = this.model.marks.get(label);
      if (mark) {
        g.fillStyle(mark === "right" ? RIGHT_MARK : WRONG_MARK, MARK_ALPHA).fillRect(
          LEFT + answers.x + 4,
          HEADER_LINE + i * ROW_HEIGHT + 2,
          answers.width - 6,
          ROW_HEIGHT - 4,
        );
      }
      this.write(label, LEFT + LABEL_COLUMN.x + LABEL_COLUMN.width / 2, cy, 40, 0.5, 0.5);
      const notes = this.model.rows.get(label)!;
      for (const column of this.columns) {
        const value = notes[column.field];
        if (value !== null) this.drawNote(g, column, value, LEFT + column.x, cy);
      }
    });
  }

  // A note written in a cell whose left edge is at x, centered on row
  // center cy.
  private drawNote(g: Phaser.GameObjects.Graphics, column: Column, value: string, x: number, cy: number) {
    const choice = column.choices.find((c) => c.value === value);
    if (column.field === "flame") {
      swatch(g, choice?.color ?? null, x + 30, cy, 15);
      this.write(value, x + 54, cy, 30, 0, 0.5);
    } else if (column.field === "ph") {
      roundRect(g, choice?.color ?? PAPER, x + 22, cy - 16, 32, 32, 6, 3);
      this.write(value, x + 70, cy, 36, 0, 0.5);
    } else if (column.field === "guess") {
      this.write(value, x + 14, cy, 28, 0, 0.5, column.width - 24);
    } else {
      this.write(value, x + column.width / 2, cy, 30, 0.5, 0.5);
    }
  }

  // Where the picker for a cell goes: just under the cell, or above it if
  // there isn't room below, and kept on the page.
  private pickerFor(label: string, column: Column): Picker {
    const rows = Math.ceil(column.choices.length / column.columns);
    const erase = this.model.rows.get(label)?.[column.field] != null;
    const width = column.columns * column.choiceWidth + PICKER_PAD * 2;
    const height = rows * column.choiceHeight + PICKER_PAD * 2 + (erase ? ERASE_HEIGHT : 0);
    const row = [...this.model.rows.keys()].indexOf(label);
    const cellTop = HEADER_LINE + row * ROW_HEIGHT;
    const below = cellTop + ROW_HEIGHT + 4;
    const y = below + height <= BOTTOM - 10 ? below : cellTop - 4 - height;
    const centered = LEFT + column.x + column.width / 2 - width / 2;
    const x = Math.min(RIGHT - 20 - width, Math.max(LEFT + 20, centered));
    return { label, column, x, y, width, height, erase };
  }

  // Each choice's box in the picker, and "erase" along the bottom if the
  // cell has something written in it.
  private choiceBoxes(picker: Picker) {
    const { column } = picker;
    const boxes: { value: string | null; choice?: Choice; box: Box }[] = column.choices.map(
      (choice, i) => ({
        value: choice.value,
        choice,
        box: {
          x: picker.x + PICKER_PAD + (i % column.columns) * column.choiceWidth,
          y: picker.y + PICKER_PAD + Math.floor(i / column.columns) * column.choiceHeight,
          width: column.choiceWidth,
          height: column.choiceHeight,
        },
      }),
    );
    if (picker.erase) {
      boxes.push({
        value: null,
        box: {
          x: picker.x + PICKER_PAD,
          y: picker.y + picker.height - PICKER_PAD - ERASE_HEIGHT + 6,
          width: picker.width - PICKER_PAD * 2,
          height: ERASE_HEIGHT - 6,
        },
      });
    }
    return boxes;
  }

  private drawPicker(picker: Picker) {
    const g = this.scene.add.graphics();
    this.add(g);
    roundRect(g, 0xffffff, picker.x, picker.y, picker.width, picker.height, 12, 5);
    const current = this.model.rows.get(picker.label)?.[picker.column.field] ?? null;
    for (const { value, choice, box } of this.choiceBoxes(picker)) {
      const x = box.x + 4;
      const y = box.y + 4;
      const w = box.width - 8;
      const h = box.height - 8;
      const cy = y + h / 2;
      const field = picker.column.field;
      const picked = value !== null && value === current;
      if (field === "ph" && choice) {
        roundRect(g, choice.color ?? PAPER, x, y, w, h, 8, picked ? 6 : 3);
        const dark = Number(choice.value) >= 10 || Number(choice.value) <= 1;
        this.write(choice.value, x + w / 2, cy, 30, 0.5, 0.5, undefined, dark ? "#ffffff" : PEN);
        continue;
      }
      roundRect(g, picked ? HOVER : PAPER, x, y, w, h, 8, picked ? 5 : 3);
      if (value === null) {
        this.write("erase", x + w / 2, cy, 26, 0.5, 0.5);
      } else if (field === "flame") {
        swatch(g, choice?.color ?? null, x + 26, cy, 14);
        this.write(value, x + 50, cy, 28, 0, 0.5);
      } else {
        this.write(value, x + w / 2, cy, field === "guess" ? 25 : 28, 0.5, 0.5);
      }
    }
  }

  // A light wash over whatever a click would act on.
  private drawHover(x: number, y: number) {
    const g = this.hover;
    g.clear();
    const target = this.targetAt(x, y);
    if (!target) return;
    g.fillStyle(HOVER, 0.6);
    if (target.kind === "next" || target.kind === "previous") {
      g.fillPoints(cornerFold(target.kind === "next" ? 1 : -1).map(([px, py]) => new Phaser.Math.Vector2(px, py)), true);
    } else if (target.kind === "check") {
      const b = CHECK_BUTTON;
      g.fillRoundedRect(b.x + 3, b.y + 3, b.width - 6, b.height - 6, 10);
    } else if (target.kind === "cell" && !this.picker) {
      // A locked-in answer can't be clicked, so it doesn't light up.
      if (target.column.field === "guess" && this.model.locked(target.label)) return;
      const row = [...this.model.rows.keys()].indexOf(target.label);
      g.fillRect(LEFT + target.column.x + 2, HEADER_LINE + row * ROW_HEIGHT + 2, target.column.width - 4, ROW_HEIGHT - 4);
    }
  }

  private write(
    text: string,
    x: number,
    y: number,
    size: number,
    originX = 0,
    originY = 1,
    wrapWidth?: number,
    color = PEN,
  ) {
    const t = this.scene.add
      .text(x, y, text, {
        fontFamily: HANDWRITING,
        fontSize: `${size}px`,
        color,
        wordWrap: wrapWidth ? { width: wrapWidth } : undefined,
      })
      .setOrigin(originX, originY);
    this.add(t);
    return t;
  }
}

function inside(box: Box, x: number, y: number) {
  return x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height;
}

// The folded corner flap: bottom right (side 1) or bottom left (side -1).
function cornerFold(side: 1 | -1): Pt[] {
  const edge = side === 1 ? RIGHT : LEFT;
  const inward = edge - side * CORNER;
  return [
    [edge, BOTTOM - CORNER],
    [inward, BOTTOM],
    [inward, BOTTOM - CORNER],
  ];
}

// Within the bottom corner square, so the whole corner is easy to hit.
function inCorner(x: number, y: number, side: 1 | -1) {
  const nearSide = side === 1 ? x >= RIGHT - CORNER : x <= LEFT + CORNER;
  return nearSide && y >= BOTTOM - CORNER && y <= BOTTOM;
}

// A dot of flame color. No color is an empty ring.
function swatch(g: Phaser.GameObjects.Graphics, color: number | null, x: number, y: number, r: number) {
  if (color === null) {
    g.lineStyle(3, INK, 1).strokeCircle(x, y, r);
    return;
  }
  ellipse(g, color, x, y, r * 2, r * 2, 3);
}
