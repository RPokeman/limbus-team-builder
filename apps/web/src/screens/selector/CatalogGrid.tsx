// apps/web/src/screens/selector/CatalogGrid.tsx
import React, { useEffect, useRef, useState } from "react";
import { SINNER_ORDER, type EgoRecord, type IdentityRecord, type TeamState } from "@limbus/core/types";
import { egoIconUrl, identityPortraitUrl, rarityBorderUrl } from "../../catalog/assets";
import { VerticalDragScroll } from "./VerticalDragScroll";

function LazyImg(props: {
  src: string;
  alt: string;
  style: React.CSSProperties;
  loading?: "lazy" | "eager";
}) {
  const { src, alt, style, loading = "lazy" } = props;
  const ref = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;

    // Fallback: load immediately if IO isn't available.
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const el = ref.current;
    if (!el) {
      setShouldLoad(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setShouldLoad(true);
            obs.disconnect();
            return;
          }
        }
      },
      // Start loading a bit before it scrolls into view to avoid pop-in.
      { root: null, rootMargin: "600px 0px", threshold: 0.01 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      {shouldLoad ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          style={style}
        />
      ) : null}
    </div>
  );
}

export function CatalogGrid(props: {
  mode: "identities" | "ego";

  orderedKeys: string[];
  byIdentityKey: Map<string, IdentityRecord>;
  byEgoKey: Map<string, EgoRecord>;

  teamState: TeamState;

  onPickIdentity: (key: string) => void;
  onPickEgo: (key: string) => void;
}) {
  const {
    mode,
    orderedKeys,
    byIdentityKey,
    byEgoKey,
    teamState,
    onPickIdentity,
    onPickEgo,
  } = props;

  return (
    <div style={{ padding: 12, height: "100%", minHeight: 0 }}>
      <VerticalDragScroll height="100%">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, var(--catalog-item-width)), 1fr))",
            gap: 10,
            paddingRight: 6,
          }}
        >
          {orderedKeys.map((key) => {
            if (mode === "identities") {
              const rec = byIdentityKey.get(key);
              if (!rec) return null;

              const slot = teamState.slots[SINNER_ORDER.indexOf(rec.sinner)];
              const active = slot?.identityKey === rec.page;
              const enabled = rec.gameId !== undefined;
              const portrait = identityPortraitUrl(rec.page);
              const border = rarityBorderUrl(rec.rarity);

              return (
                <button
                  key={key}
                  onClick={() => onPickIdentity(key)}
                  disabled={!enabled}
                  style={cardStyle(active, enabled)}
                  title={enabled ? rec.name : `${rec.name} (team code ID pending)`}
                >
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      aspectRatio: "333 / 465",
                      borderRadius: 12,
                      overflow: "hidden",
                      background: "#0b0b0d",
                    }}
                  >
                    <LazyImg
                      src={portrait}
                      alt={rec.name}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        userSelect: "none",
                        pointerEvents: "none",
                      }}
                    />

                    <img
                      src={border}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "fill",
                        userSelect: "none",
                        pointerEvents: "none",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      fontWeight: 900,
                      fontSize: 12,
                      lineHeight: 1.2,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {rec.name}
                  </div>
                  {!enabled && <small>Team code ID pending</small>}
                </button>
              );
            }

            const rec = byEgoKey.get(key);
            if (!rec) return null;

            const { tier } = rec;
            const slot = teamState.slots[SINNER_ORDER.indexOf(rec.sinner)];
            const active = slot?.egos[tier] === rec.page;
            const enabled = rec.gameId !== undefined;
            const icon = egoIconUrl(rec.page);

            return (
              <button
                key={key}
                onClick={() => onPickEgo(key)}
                disabled={!enabled}
                style={cardStyle(active, enabled)}
                title={enabled ? rec.name : `${rec.name} (team code ID pending)`}
              >
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "1 / 1",
                    borderRadius: 12,
                    overflow: "hidden",
                    background: "#0b0b0d",
                  }}
                >
                  <LazyImg
                    src={icon}
                    alt={rec.name}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      userSelect: "none",
                      pointerEvents: "none",
                    }}
                  />

                  <div
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      padding: "4px 8px",
                      borderRadius: 999,
                      background: "rgba(0,0,0,0.65)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      fontWeight: 900,
                      fontSize: 11,
                      letterSpacing: 0.2,
                      pointerEvents: "none",
                    }}
                  >
                    {tier}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 8,
                    fontWeight: 900,
                    fontSize: 12,
                    lineHeight: 1.2,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {rec.name}
                </div>
                {!enabled && <small>Team code ID pending</small>}
              </button>
            );
          })}
        </div>
      </VerticalDragScroll>
    </div>
  );
}

function cardStyle(active: boolean, enabled: boolean): React.CSSProperties {
  return {
    padding: 10,
    borderRadius: 14,
    border: `1px solid ${active ? "#ffb84d" : "#2a2a33"}`,
    background: active ? "rgba(255,184,77,0.08)" : "#101015",
    color: "#eee",
    cursor: enabled ? "pointer" : "default",
    opacity: enabled ? 1 : 0.75,
    textAlign: "left",
  };
}
