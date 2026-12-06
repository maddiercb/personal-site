import Phaser from "phaser";
import { drawRag } from "../art/rag";
import { RAG, RAG_LENGTH, RAG_WIDTH } from "../layout";

// The dish towel hanging behind the sink. It stays on its hook: clicking it
// uses it on whatever's in hand (BenchScene decides what that does).
export class Rag {
  constructor(scene: Phaser.Scene, onClick: () => void, depth: number) {
    const g = scene.add.graphics().setDepth(depth);
    drawRag(g, RAG.x, RAG.hookY, RAG_WIDTH, RAG_LENGTH);

    g.setInteractive(
      new Phaser.Geom.Rectangle(
        RAG.x - RAG_WIDTH / 2 - 4,
        RAG.hookY - 18,
        RAG_WIDTH + 8,
        RAG_LENGTH + 28,
      ),
      Phaser.Geom.Rectangle.Contains,
    ).on(
      "pointerdown",
      (
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        onClick();
        // Wiping something shouldn't also set it down.
        event.stopPropagation();
      },
    );
  }
}
