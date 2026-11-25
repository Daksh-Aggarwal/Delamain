import React, { useState } from "react";
import { Location } from "../types";
import { colors as c } from "../theme";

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
        background: "#F1F5F9",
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
          <filter id="clean-map">
            <feColorMatrix type="saturate" values="0.45" />
          </filter>
        </defs>

        <g filter="url(#clean-map)" opacity=".92">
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

        {/* Route casing and line */}
        <polyline
          opacity={hasRoute ? 0.9 : 0}
          points={path}
          fill="none"
          stroke="white"
          strokeWidth="9"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <polyline
          opacity={hasRoute ? 1 : 0}
          points={path}
          fill="none"
          stroke={c.green}
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Intermediate waypoint dots */}
        {(hasRoute ? all.slice(1, -1) : []).map((p, i) => {
          const v = pos(p);
          return (
            <circle
              key={i}
              cx={v.x}
              cy={v.y}
              r="4.5"
              fill="white"
              stroke={c.green}
              strokeWidth="2.5"
            />
          );
        })}

        {/* Origin and Destination Pin Markers */}
        {[
          {
            p: a,
            label: pickup?.label.split(",")[0] || (hero ? "Patiala" : "Pickup"),
            show: hasRoute || !!pickup,
            first: true,
          },
          {
            p: b,
            label: dropoff?.label.split(",")[0] || (hero ? "Delhi" : "Dropoff"),
            show: hasRoute || !!dropoff,
            first: false,
          },
        ]
          .filter((marker) => marker.show)
          .map(({ p, label, first }, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r="16"
                fill={first ? c.green : c.amber}
                opacity=".18"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r="7"
                fill={first ? c.green : c.amber}
                stroke="white"
                strokeWidth="2.5"
              />
              <rect
                x={p.x + 16}
                y={p.y - 16}
                width={Math.max(64, label.length * 8 + 22)}
                height="32"
                rx="8"
                fill="white"
                stroke={c.line}
                strokeWidth="1"
                style={{
                  filter: "drop-shadow(0 2px 4px rgba(15,23,42,0.12))",
                }}
              />
              <circle
                cx={p.x + 26}
                cy={p.y}
                r="3.5"
                fill={first ? c.green : c.amber}
              />
              <text
                x={p.x + 36}
                y={p.y + 4}
                fill={c.ink}
                fontSize="12"
                fontWeight="700"
              >
                {label}
              </text>
            </g>
          ))}
      </svg>

      {/* Modern Zoom Controls */}
      <div
        style={{
          position: "absolute",
          right: 16,
          top: 16,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {[1, -1].map((n) => (
          <button
            key={n}
            aria-label={n > 0 ? "Zoom in" : "Zoom out"}
            onClick={() => setAdjust((v) => Math.max(-2, Math.min(3, v + n)))}
            style={{
              height: 34,
              width: 34,
              border: `1px solid ${c.line}`,
              borderRadius: 8,
              background: "white",
              fontSize: 18,
              fontWeight: "600",
              color: c.ink,
              cursor: "pointer",
              boxShadow: "0 1px 3px rgba(15,23,42,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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
          bottom: 6,
          right: 8,
          fontSize: 10,
          color: c.muted,
          background: "rgba(255,255,255,0.85)",
          padding: "2px 6px",
          borderRadius: 4,
          textDecoration: "none",
        }}
      >
        © OpenStreetMap
      </a>
    </div>
  );
}
