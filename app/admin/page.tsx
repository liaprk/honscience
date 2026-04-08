"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import axios from "axios";

const ForceGraph2D = dynamic(
  () => import("react-force-graph-2d").then(mod => mod.default),
  { ssr: false }
);

interface Node {
  id: string;
  x?: number;
  y?: number;
  fx?: number;
  fy?: number;
  group?: string;
}

interface Link {
  source: string;
  target: string;
  type: string;
}

export default function MasterPage() {
  const [data, setData] = useState<{ nodes: Node[]; links: Link[]; sha?: string }>({ nodes: [], links: [] });
  const GITHUB_TOKEN = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
  const REPO = "your-username/breast-dev-map";
  const FILE_PATH = "positions.json";
  const BRANCH = "main"; // or master

  useEffect(() => {
    async function fetchPositions() {
      if (!GITHUB_TOKEN) return;
      const url = `https://api.github.com/repos/${REPO}/contents/${FILE_PATH}?ref=${BRANCH}`;
      const res = await axios.get(url, {
        headers: { Authorization: `token ${GITHUB_TOKEN}` }
      });
      const content = JSON.parse(atob(res.data.content));
      const nodes = content.map((n: Node) => ({ ...n, group: n.group || "default" }));
      const links: Link[] = [
        { source: "Estradiol", target: "SHBG", type: "activates" },
        { source: "SHBG", target: "Breast Development", type: "modulates" },
        { source: "Testosterone", target: "Breast Development", type: "inhibits" },
        { source: "TGF-β", target: "Breast Development", type: "inhibits" }
      ];
      setData({ nodes, links, sha: res.data.sha });
    }
    fetchPositions();
  }, [GITHUB_TOKEN]);

  const saveToGitHub = async () => {
    if (!data.sha) return;
    const positions = data.nodes.map(n => ({ id: n.id, x: n.fx || n.x, y: n.fy || n.y }));
    const content = btoa(JSON.stringify(positions, null, 2));
    await axios.put(
      `https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`,
      {
        message: "Update node positions",
        content,
        sha: data.sha,
        branch: BRANCH
      },
      { headers: { Authorization: `token ${GITHUB_TOKEN}` } }
    );
    alert("Positions saved to GitHub!");
  };

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <button
        onClick={saveToGitHub}
        style={{ position: "absolute", zIndex: 1, top: 10, left: 10 }}
      >
        Save Positions
      </button>

      <ForceGraph2D
        graphData={data}
        d3Alpha={0} // disable physics
        d3VelocityDecay={1}
        linkDirectionalArrowLength={6}
        linkDirectionalArrowRelPos={1}
        linkColor={link =>
          link.type === "inhibits" ? "red" :
          link.type === "activates" ? "green" :
          "gray"
        }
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
        nodePointerAreaPaint={(node, color, ctx) => {
          const label = node.id;
          const fontSize = 12;
          const padding = 6;
          const textWidth = ctx.measureText(label).width;
          ctx.fillStyle = color;
          ctx.fillRect(node.x - textWidth/2 - padding/2, node.y - fontSize/2 - padding/2, textWidth + padding, fontSize + padding);
        }}
        onNodeDragEnd={node => {
          node.fx = node.x;
          node.fy = node.y;
        }}
      />
    </div>
  );
}