import React, { useState } from "react";
import { Location } from "../types";
type Props = {
  points?: { lat: number; lng: number }[];
  pickup?: Location | null;
  dropoff?: Location | null;
  onPick?: (p: Location) => void;
  hero?: boolean;
};
const demo = [
  { lat: 30.3398, lng: 76.3869 },
  { lat: 30.483, lng: 76.593 },
  { lat: 30.3782, lng: 76.7767 },
  { lat: 29.6857, lng: 76.9905 },
  { lat: 29.3909, lng: 76.9635 },
  { lat: 28.6139, lng: 77.209 },
];
const merc = (p: { lat: number; lng: number }, z: number) => {
  const scale = 256 * 2 ** z;
  return {
    x: ((p.lng + 180) / 360) * scale,
    y:
      ((1 - Math.asinh(Math.tan((p.lat * Math.PI) / 180)) / Math.PI) / 2) *
      scale,
  };
};
export default function RouteMap({
  points = [],
  pickup,
  dropoff,
  onPick,
  hero = false,
}: Props) {
  const [adjust, setAdjust] = useState(0);
  const all = points.length
    ? points
    : pickup && dropoff
      ? [pickup, dropoff]
      : demo;
  const view = (() => {
    const coords = [
      ...all,
      ...([pickup, dropoff].filter(Boolean) as Location[]),
    ];
    let lat = coords.reduce((a, p) => a + p.lat, 0) / coords.length,
      lng = coords.reduce((a, p) => a + p.lng, 0) / coords.length;
    const span =
      Math.max(...coords.map((p) => p.lat)) -
      Math.min(...coords.map((p) => p.lat));
    let z = Math.max(
      5,
      Math.min(13, Math.floor(Math.log2(250 / Math.max(span, 0.02)))) + adjust,
    );
    const center = merc({ lat, lng }, z);
    return { z, center };
  })();
  const { z, center } = view;
  const width = 700,
    height = 560;
  const ox = center.x - width / 2,
    oy = center.y - height / 2;
  const pos = (p: { lat: number; lng: number }) => {
    const v = merc(p, z);
    return { x: v.x - ox, y: v.y - oy };
  };
  const hasRoute =
    !onPick && (points.length > 1 || !!(pickup && dropoff) || hero);
  const path = all
    .map((p) => {
      const v = pos(p);
      return `${v.x},${v.y}`;
    })
    .join(" ");
  const tiles = [];
  for (let x = Math.floor(ox / 256); x <= Math.floor((ox + width) / 256); x++)
    for (
      let y = Math.floor(oy / 256);
      y <= Math.floor((oy + height) / 256);
      y++
    )
      tiles.push({ x, y });
  const start = pickup || all[0],
    end = dropoff || all[all.length - 1];
  const a = pos(start),
    b = pos(end);
  return (
    <div
      style={{
        height: "100%",
        minHeight: 320,
        width: "100%",
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        background: "#E8ECDF",
        fontFamily: "Manrope,system-ui,sans-serif",
      }}
    >
      <svg
        role="img"
        aria-label="Map showing the route and selected locations"
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: "absolute",
          inset: 0,
          cursor: onPick ? "crosshair" : "default",
        }}
        onClick={(e) => {
          if (!onPick) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const scale = Math.max(rect.width / width, rect.height / height);
          const x =
              (e.clientX - rect.left - rect.width / 2) / scale + width / 2 + ox,
            y =
              (e.clientY - rect.top - rect.height / 2) / scale +
              height / 2 +
              oy;
          const n = Math.PI - (2 * Math.PI * y) / (256 * 2 ** z);
          onPick({
            lat: (180 / Math.PI) * Math.atan(Math.sinh(n)),
            lng: (x / (256 * 2 ** z)) * 360 - 180,
            label: "Dropped pin",
          });
        }}
      >
        <defs>
          <filter id="map-tone">
            <feColorMatrix type="saturate" values="0.15" />
            <feComponentTransfer>
              <feFuncR type="linear" slope=".83" intercept=".11" />
              <feFuncG type="linear" slope=".87" intercept=".1" />
              <feFuncB type="linear" slope=".78" intercept=".12" />
            </feComponentTransfer>
          </filter>
        </defs>
        <g filter="url(#map-tone)" opacity=".8">
          {tiles.map((t) => (
            <image
              key={`${z}-${t.x}-${t.y}`}
              href={`https://tile.openstreetmap.org/${z}/${t.x}/${t.y}.png`}
              x={t.x * 256 - ox}
              y={t.y * 256 - oy}
              width="256"
              height="256"
            />
          ))}
        </g>
        <polyline
          opacity={hasRoute ? 1 : 0}
          points={path}
          fill="none"
          stroke="white"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <polyline
          opacity={hasRoute ? 1 : 0}
          points={path}
          fill="none"
          stroke="#315C43"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {(hasRoute ? all.slice(1, -1) : []).map((p, i) => {
          const v = pos(p);
          return (
            <circle
              key={i}
              cx={v.x}
              cy={v.y}
              r="4"
              fill="white"
              stroke="#315C43"
              strokeWidth="2"
            />
          );
        })}
        {[
          {
            p: a,
            label: pickup?.label.split(",")[0] || (hero ? "Patiala" : "Start"),
            show: hasRoute || !!pickup,
            first: true,
          },
          {
            p: b,
            label: dropoff?.label.split(",")[0] || (hero ? "Delhi" : "Finish"),
            show: hasRoute || !!dropoff,
            first: false,
          },
        ]
          .filter((marker) => marker.show)
          .map(({ p, label, first }, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="14" fill="#315C43" opacity=".15" />
              <circle
                cx={p.x}
                cy={p.y}
                r="7"
                fill={first ? "#315C43" : "#D8EDAE"}
                stroke="white"
                strokeWidth="3"
              />
              <rect
                x={p.x + 18}
                y={p.y - 17}
                width={Math.max(64, label.length * 8 + 24)}
                height="34"
                rx="8"
                fill="white"
              />
              <text
                x={p.x + 30}
                y={p.y + 5}
                fill="#252D28"
                fontSize="13"
                fontWeight="600"
              >
                {label}
              </text>
            </g>
          ))}
      </svg>
      {hero && (
        <>
          <div
            style={{
              position: "absolute",
              top: 24,
              left: 24,
              background: "#FFFFFFE8",
              borderRadius: 8,
              padding: "10px 14px",
              fontSize: 12,
              letterSpacing: 1,
              color: "#315C43",
              fontWeight: 600,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 9,
                background: "#315C43",
              }}
            />{" "}
            A SHARED WAY FORWARD
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 40,
              left: 24,
              right: 24,
              background: "#FFFFFFF5",
              border: "1px solid #E2E6DC",
              padding: 16,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                height: 40,
                width: 40,
                background: "#EDF2E9",
                borderRadius: 12,
                display: "grid",
                placeItems: "center",
                color: "#315C43",
                fontSize: 24,
              }}
            >
              ↗
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#252D28" }}>
                A little detour. A lot more possibility.
              </div>
              <div style={{ fontSize: 12, color: "#778078", marginTop: 4 }}>
                Find a seat anywhere along the route.
              </div>
            </div>
          </div>
        </>
      )}
      <div
        style={{
          position: "absolute",
          right: 16,
          top: 24,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {[1, -1].map((n) => (
          <button
            key={n}
            aria-label={n > 0 ? "Zoom in" : "Zoom out"}
            onClick={() => setAdjust((v) => Math.max(-2, Math.min(3, v + n)))}
            style={{
              height: 32,
              width: 32,
              border: "1px solid #E2E6DC",
              borderRadius: 8,
              background: "white",
              fontSize: 18,
              color: "#315C43",
              cursor: "pointer",
            }}
          >
            {n > 0 ? "+" : "−"}
          </button>
        ))}
      </div>
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        style={{
          position: "absolute",
          bottom: 4,
          right: 8,
          fontSize: 10,
          color: "#56654D",
          background: "#FFFFFFCC",
          padding: "2px 4px",
        }}
      >
        © OpenStreetMap contributors
      </a>
    </div>
  );
}
