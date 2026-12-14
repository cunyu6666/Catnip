import { createSignal, For, lazy, onSettled, Show } from "solid-js";

const AgentAvatar = lazy(() =>
  import("@openbot/ui/features/agents/AgentAvatar").then((module) => ({ default: module.AgentAvatar })),
);

type HoneycombTile = { kind: "agent"; seed: string };

interface HoneycombCell {
  index: number;
  tile: HoneycombTile;
}

function scatteredPhase(index: number): number {
  return ((Math.imul(index + 1, 0x9e3779b1) >>> 0) / 0x100000000) * 60;
}

export function honeycombRows(rows: number, columns: number, prefix: string): HoneycombCell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      const index = row * columns + column;
      return { index, tile: { kind: "agent", seed: `${prefix}-${index}` } };
    }),
  );
}

export function AgentHoneycomb(props: { rows: HoneycombCell[][]; stillUnder: () => HTMLElement | undefined }) {
  let comb: HTMLDivElement | undefined;
  const [near, setNear] = createSignal(false);
  const cells = new Map<number, HTMLElement>();
  const [awake, setAwake] = createSignal<ReadonlySet<number>>(new Set());
  onSettled(() => {
    const box = props.stillUnder();
    if (!comb || !box || !globalThis.ResizeObserver) return;
    const observer = new ResizeObserver(() => {
      const still = box.getBoundingClientRect();
      const next = new Set<number>();
      for (const [index, cell] of cells) {
        const rect = cell.getBoundingClientRect();
        const outside =
          rect.right <= still.left || rect.left >= still.right || rect.bottom <= still.top || rect.top >= still.bottom;
        if (outside && scatteredPhase(index) < 20) next.add(index);
      }
      setAwake(next);
    });
    observer.observe(box);
    observer.observe(comb);
    return () => observer.disconnect();
  });
  const [scrolling, setScrolling] = createSignal(false);
  onSettled(() => {
    let timer: number | undefined;
    const scroll = () => {
      setScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), 200);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      window.clearTimeout(timer);
    };
  });
  onSettled(() => {
    if (!comb || !globalThis.IntersectionObserver) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(comb);
    return () => observer.disconnect();
  });
  const [hovered, setHovered] = createSignal<number | null>(null);
  return (
    <div ref={comb} class="agent-honeycomb">
      <For each={props.rows}>
        {(row) => (
          <div class="agent-honeycomb-row">
            <For each={row}>
              {(cell) => (
                <span
                  ref={(element) => cells.set(cell.index, element)}
                  class="agent-honeycomb-cell"
                  data-kind={cell.tile.kind}
                  onPointerEnter={() => setHovered(cell.index)}
                  onPointerLeave={() => setHovered((index) => (index === cell.index ? null : index))}
                >
                  <Show when={near()}>
                    <AgentAvatar
                      seed={cell.tile.seed}
                      hue={null}
                      shape="squircle"
                      motion={awake().has(cell.index) && !scrolling() ? "always" : "hover"}
                      animationOffset={scatteredPhase(cell.index)}
                      followPointer={hovered() === cell.index}
                      class="agent-honeycomb-avatar"
                    />
                  </Show>
                </span>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
  );
}
