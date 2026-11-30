import { AnimatePresence, motion } from "framer-motion";
import { easeOut } from "../../motion/primitives";
import type { FeedEvent } from "./data";
import { Dot } from "./ui";

/**
 * Live log: a pure function of `tick`. Each tick a new event enters at the
 * top and older ones slide down. Stable keys let framer-motion animate it.
 */
export function ActivityFeed({
  events,
  tick,
  count = 5,
  everySeconds = 3,
  filterKey = "all",
  onSelect,
}: {
  events: FeedEvent[];
  tick: number;
  count?: number;
  everySeconds?: number;
  filterKey?: string;
  onSelect?: () => void;
}) {
  if (events.length === 0) {
    return <p className="empty">Nothing here yet.</p>;
  }
  const base = tick + count - 1;
  const items = Array.from({ length: count }, (_, k) => {
    const i = base - k;
    return { i, ev: events[((i % events.length) + events.length) % events.length] };
  });

  return (
    <ul className="feed" aria-live="off">
      <AnimatePresence initial={false} mode="popLayout">
        {items.map(({ i, ev }, idx) => (
          <motion.li
            key={`${filterKey}-${i}`}
            layout
            className={`feed-item${onSelect ? " is-clickable" : ""}`}
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: easeOut }}
            onClick={onSelect}
            onKeyDown={
              onSelect
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect();
                    }
                  }
                : undefined
            }
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect ? 0 : undefined}
          >
            <Dot tone={ev.tone} />
            <div className="feed-text">
              <b>{ev.who}</b>
              <span>{ev.text}</span>
            </div>
            <time className="feed-time">
              {idx === 0 ? "just now" : `${idx * everySeconds}s ago`}
            </time>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
