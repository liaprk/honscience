"use client";

import dynamic from "next/dynamic";

const ForceGraph2D = dynamic(
  () => import("react-force-graph-2d").then(mod => mod.default),
  { ssr: false }
);

export default function Home() {
  const data = {
    nodes: [
      { id: "Breast Development", group: "outcome", x: 0, y: 0 },
      { id: "Estradiol", group: "promoter", x: -200, y: -100 },
      { id: "SHBG", group: "modulator", x: -100, y: 0 },
      { id: "Testosterone", group: "inhibitor", x: -200, y: 100 },
      { id: "TGF-β", group: "inhibitor", x: -100, y: 150 },
      { id: "Wnt Signaling", group: "prerequisite", x: 200, y: -150 },
      { id: "Leptin", group: "prerequisite", x: 200, y: -50 },
      { id: "Intramammary Fat", group: "structural", x: 150, y: 100 }
    ],
    links: [
      { source: "Estradiol", target: "SHBG", type: "activates" },
      { source: "SHBG", target: "Breast Development", type: "modulates" },
      { source: "Testosterone", target: "Breast Development", type: "inhibits" },
      { source: "TGF-β", target: "Breast Development", type: "inhibits" }
    ]
  };

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <ForceGraph2D
        graphData={data}

        // === ARROWS & LINK COLORS ===
        linkDirectionalArrowLength={6}
        linkDirectionalArrowRelPos={1}
        linkColor={link =>
          link.type === "inhibits" ? "red" :
          link.type === "activates" ? "green" :
          "gray"
        }

        // === DISABLE PHYSICS ===
        d3Alpha={0}
        d3VelocityDecay={1}

        // === CUSTOM NODE BOXES ===
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.id;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;

          const textWidth = ctx.measureText(label).width;
          const padding = 6;

          ctx.fillStyle = node.group === 'promoter' ? 'lightgreen' :
                          node.group === 'inhibitor' ? 'lightcoral' :
                          node.group === 'modulator' ? 'lightyellow' :
                          node.group === 'prerequisite' ? 'lightblue' :
                          node.group === 'structural' ? 'lavender' :
                          'white';
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 1 / globalScale;
          ctx.fillRect(node.x - textWidth / 2 - padding/2, node.y - fontSize / 2 - padding/2, textWidth + padding, fontSize + padding);
          ctx.strokeRect(node.x - textWidth / 2 - padding/2, node.y - fontSize / 2 - padding/2, textWidth + padding, fontSize + padding);

          ctx.fillStyle = 'black';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, node.x, node.y);
        }}

        // === ENABLE DRAGGING WITH HITBOX ===
        nodePointerAreaPaint={(node, color, ctx) => {
          const label = node.id;
          const fontSize = 12;
          const padding = 6;
          const textWidth = ctx.measureText(label).width;

          ctx.fillStyle = color; // invisible but necessary for pointer events
          ctx.fillRect(node.x - textWidth/2 - padding/2, node.y - fontSize/2 - padding/2, textWidth + padding, fontSize + padding);
        }}

        // === STICK NODE AFTER DRAG ===
        onNodeDragEnd={node => {
          node.fx = node.x;
          node.fy = node.y;
        }}
      />
    </div>
  );
}