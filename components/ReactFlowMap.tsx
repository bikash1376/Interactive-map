
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, ExternalLink, BookOpen, Video, FileText, Plus } from "lucide-react";
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ModeToggle } from "./ModeToggle";

interface Resource {
  title: string;
  url: string;
  type: "article" | "video" | "book";
}

// Node data including callback for expanding
interface LearningNode {
  id: string;
  label: string;
  description: string;
  resources: Resource[];
  level: "Beginner" | "Intermediate" | "Advanced";
}

interface LearningMap {
  nodes: LearningNode[];
  edges: { source: string; target: string }[];
}

// Custom Node Component
type MapNodeData = LearningNode & {
  onExpand?: (node: LearningNode) => void;
  expanding?: boolean;
  [key: string]: unknown;
};
const MapNode = ({ data }: NodeProps<Node<MapNodeData>>) => {
  const [open, setOpen] = useState(false);

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner": return "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700";
      case "Intermediate": return "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700";
      case "Advanced": return "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700";
      default: return "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600";
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "article": return <FileText className="w-4 h-4" />;
      case "video": return <Video className="w-4 h-4" />;
      case "book": return <BookOpen className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <>
      <Handle type="target" position={Position.Left} className="w-4 h-4 !bg-muted-foreground" />
      <div
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-2xl border-2 bg-card/95 backdrop-blur-sm text-card-foreground p-5 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all w-[450px]"
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-xl truncate pr-3">{data.label}</h4>
          <Badge variant="outline" className={`text-sm px-3 py-1 ${getLevelColor(data.level)}`}>
            {data.level}
          </Badge>
        </div>
        <p className="text-base text-muted-foreground line-clamp-3 leading-relaxed">{data.description}</p>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            data.onExpand?.(data);
          }}
          className="absolute -right-4 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground rounded-full p-2 shadow-lg hover:scale-110 hover:bg-primary/90 transition-all z-10"
          title="Expand topic"
        >
          {data.expanding ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
        </button>

        {data.resources.length > 0 && (
          <div className="flex gap-3 mt-4 flex-wrap">
            {data.resources.slice(0, 2).map((r: Resource, i: number) => (
              <div key={i} className="flex items-center gap-2 text-sm text-primary/80 bg-muted/50 px-2 py-1 rounded-md">
                {getIcon(r.type)}
                <span className="truncate max-w-[160px]">{r.title}</span>
              </div>
            ))}
            {data.resources.length > 2 && (
              <span className="text-sm text-muted-foreground self-center">+{data.resources.length - 2}</span>
            )}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} className="w-4 h-4 !bg-primary" />

      {/* Sheet for details */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto p-6">
          <SheetHeader className="mb-6 space-y-2">
            <div className="flex items-start justify-between gap-2">
               <SheetTitle className="text-xl font-bold leading-tight">
                {data.label}
              </SheetTitle>
              <Badge variant="outline" className={`shrink-0 text-xs px-2 py-0.5 ${getLevelColor(data.level)}`}>
                {data.level}
              </Badge>
            </div>
            <SheetDescription className="text-sm text-muted-foreground leading-relaxed">
              {data.description}
            </SheetDescription>
          </SheetHeader>
          
          <div className="space-y-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 text-foreground pb-2 border-b">
              <BookOpen className="w-4 h-4" /> Learning Resources
            </h4>
            {data.resources.length > 0 ? (
              <ul className="grid gap-3">
                {data.resources.map((res: Resource, i: number) => (
                  <li key={i} className="group flex items-start justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                    <div className="flex items-start gap-3 overflow-hidden">
                      <div className="mt-0.5 p-1.5 rounded-md bg-muted text-muted-foreground group-hover:text-primary transition-colors">
                        {getIcon(res.type)}
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-sm font-medium truncate pr-2">{res.title}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{res.type}</span>
                      </div>
                    </div>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-xs font-medium bg-primary/10 text-primary px-2.5 py-1.5 rounded-md hover:bg-primary/20 transition-colors flex items-center gap-1.5"
                    >
                      Visit <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No specific resources listed.</p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

const nodeTypes = { learningNode: MapNode } as NodeTypes;

export default function ReactFlowMap() {
  const [topic, setTopic] = useState("");
  const [map, setMap] = useState<LearningMap | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [genDuration, setGenDuration] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // React Flow state
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<MapNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Nodes & edges will be kept in local state via useNodesState/useEdgesState. On layout we update these states directly.

  // Auto-layout with dagre
  const onLayout = useCallback(() => {
    if (!map) return;

    import("dagre").then((dagre) => {
      const g = new dagre.graphlib.Graph();
      g.setGraph({ rankdir: "LR", nodesep: 80, ranksep: 250 }); // Left-to-Right layout
      g.setDefaultEdgeLabel(() => ({}));

      map.nodes.forEach((node) => {
        g.setNode(node.id, { width: 480, height: 220 }); // Adjusted for much bigger node size (450+padding)
      });
      map.edges.forEach((edge) => {
        g.setEdge(edge.source, edge.target);
      });

      dagre.layout(g);

      const layoutedNodes: Node<MapNodeData>[] = map.nodes.map((node) => {
        const nodeWithPosition = g.node(node.id);
        return {
          id: node.id,
          type: "learningNode",
          position: {
            x: nodeWithPosition.x - nodeWithPosition.width / 2,
            y: nodeWithPosition.y - nodeWithPosition.height / 2,
          },
          data: { ...node, expanding: false, onExpand: handleExpand },
        };
      });

      setNodes(layoutedNodes);
      setEdges(
        map.edges.map((e): Edge => ({
          id: `${e.source}-${e.target}`,
          source: e.source,
          target: e.target,
          type: "bezier", // Basic bezier works best usually
          style: { strokeWidth: 3, stroke: 'var(--primary)' }, // Fixed stroke color
          animated: true,
        }))
      );
    });
  }, [map, setNodes, setEdges]);

  // Expand handler
  const handleExpand = useCallback(async (n: LearningNode) => {
    // mark node expanding
    setNodes((nds) => nds.map((item) => item.id === n.id ? { ...item, data: { ...item.data as MapNodeData, expanding: true } } : item));
    //Calling api 
    try {
      const res = await fetch("/api/generate-map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: n.label }),
      });
      if (!res.ok) throw new Error("Failed to expand topic");
      const subMap: LearningMap = await res.json();

      // prefix ids to keep uniqueness
      const prefix = `${n.id}-`;
      const newNodes: Node<MapNodeData>[] = subMap.nodes.map((sn): Node<MapNodeData> => ({
        id: prefix + sn.id,
        type: "learningNode",
        position: { x: 0, y: 0 },
        data: { ...sn, expanding: false, onExpand: handleExpand },
      }));
      const newEdges: Edge[] = subMap.edges.map((se): Edge => ({
        id: prefix + `${se.source}-${se.target}`,
        source: prefix + se.source,
        target: prefix + se.target,
        type: "bezier",
        style: { strokeWidth: 3, stroke: 'var(--primary)' },
        animated: true,
      }));

      // Find root nodes (nodes that are not targets of any edge in the subMap)
      const targetIds = new Set(subMap.edges.map(e => e.target));
      const rootNodeIds = subMap.nodes
        .filter(node => !targetIds.has(node.id))
        .map(node => prefix + node.id);

      // Connect parent only to root nodes (first-level children)
      rootNodeIds.forEach(rootId => {
        newEdges.push({
          id: `${n.id}-${rootId}`,
          source: n.id,
          target: rootId,
          type: "bezier",
          style: { strokeWidth: 3, stroke: 'var(--primary)' },
          animated: true,
        });
      });

      setNodes((nds) => [...nds, ...newNodes]);
      setEdges((eds) => [...eds, ...newEdges]);
      // re-layout whole graph
      setMap({ nodes: [...(map?.nodes || []), ...subMap.nodes.map((sn) => ({ ...sn, id: prefix + sn.id }))], edges: [...(map?.edges || []), ...newEdges.map((e) => ({ source: e.source, target: e.target }))] });
    } catch (err) {
      console.error(err);
    } finally {
      setNodes((nds) => nds.map((item) => item.id === n.id ? { ...item, data: { ...item.data as MapNodeData, expanding: false } } : item));
    }
  }, [map, setNodes, setEdges]);

  // Run layout when map loads or updates
  useEffect(() => {
    if (map) onLayout();
  }, [map, onLayout]);

  const generateMap = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }

    setLoading(true);
    startTimeRef.current = Date.now();
    setGenDuration(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setGenDuration(Date.now() - startTimeRef.current);
    }, 100);
    setError(null);
    setMap(null);

    try {
      const res = await fetch("/api/generate-map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim() }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? `Server error: ${res.status}`);
      }

      const data: LearningMap = await res.json();
      setMap(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate map");
    } finally {
      setLoading(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-muted/40">
      {/* Header */}
      <header className="border-b bg-background p-4">
        <div className="max-w-4xl mx-auto flex gap-3 items-center">
            
          <Input
            placeholder="e.g. Web Development, Quantum Physics..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generateMap()}
            disabled={loading}
            className="flex-1"
          />
          <Button onClick={generateMap} disabled={loading}>
            
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />

              </>
            ) : (
              "Generate Map"
            )}
          </Button>
          <ModeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative touch-pan-y overflow-hidden">
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
            <Card className="bg-destructive/10 border-destructive">
              <CardContent className="flex items-center gap-2 p-3 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </CardContent>
            </Card>
          </div>
        )}

        {loading && !map ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p className="text-lg">
              Generating… {genDuration >= 1000 ? (genDuration / 1000).toFixed(1) + 's' : genDuration + 'ms'}
            </p>
          </div>
        ) : map ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodesDraggable={true}
            panOnScroll={true}
            panOnDrag={true}
            zoomOnPinch={true}
            zoomOnScroll={true}
            zoomOnDoubleClick={true}
            defaultEdgeOptions={{ type: "bezier", style: { strokeWidth: 3, stroke: 'var(--primary)' }, animated: true }}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            className="bg-muted/20"
          >
            <Controls/>
            <Background gap={24} size={2} />
          </ReactFlow>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p className="text-lg">Enter a topic to generate your learning map</p>
          </div>
        )}
      </main>
    </div>
  );
};