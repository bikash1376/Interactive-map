
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, ExternalLink, BookOpen, Video, FileText, Plus, ArrowUpFromDot } from "lucide-react";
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
        className="cursor-pointer rounded-2xl border border-border/60 bg-card/95 backdrop-blur-sm text-card-foreground p-5 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all w-[450px]"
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
            <h4 className="font-semibold text-sm flex items-center gap-2 text-foreground pb-2 border-b border-border/50">
              <BookOpen className="w-4 h-4" /> Learning Resources
            </h4>
            {data.resources.length > 0 ? (
              <ul className="grid gap-3">
                {data.resources.map((res: Resource, i: number) => (
                  <li key={i} className="group flex items-start justify-between p-3 rounded-lg border border-border/40 bg-card hover:bg-muted/50 transition-colors">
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
  const [showHint, setShowHint] = useState(false);

  // React Flow state
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<MapNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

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
    if (map) {
        onLayout();
        // Show hint briefly after map generates
        setShowHint(true);
        const timer = setTimeout(() => setShowHint(false), 6000);
        return () => clearTimeout(timer);
    }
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
    setShowHint(false);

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
    <div className="flex flex-col h-screen bg-background relative selection:bg-primary/20">
      {/* Floating Navbar / Search Bar */}
      <header className="absolute top-0 left-0 right-0 z-50 p-6 flex justify-center pointer-events-none">
        <div className="w-full max-w-5xl flex items-center gap-4 pointer-events-auto">
          {/* Logo / Brand */}
          <div 
            className="hidden md:flex items-center gap-3 mr-6 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => window.location.reload()}
          >
             {/* eslint-disable-next-line @next/next/no-img-element */}
             {/* <img src="/interactive-map-logo.png" alt="Logo" className="w-12 h-12 object-contain rounded-xl shadow-sm" /> */}
             <span className="text-2xl tracking-tighter text-foreground font-[family-name:var(--font-bricolage)] font-bold">
               Interactive Map
             </span>
          </div>

          <div className={`flex-1 flex items-center gap-2 shadow-md rounded-full bg-card/80 backdrop-blur-xl border border-border/60 p-2 transition-all hover:bg-card/95 hover:shadow-lg focus-within:ring-4 focus-within:ring-primary/10 ${!map && !loading ? 'animate-pulse' : ''}`}>
            <Input
              placeholder="What do you want to learn today?"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generateMap()}
              disabled={loading}
              className="flex-1 border-none bg-transparent shadow-none h-10 px-4 text-lg placeholder:text-muted-foreground/60 focus-visible:ring-0"
            />
            <Button 
              onClick={generateMap} 
              disabled={loading} 
              size="lg"
              className="rounded-full px-8 h-10 transition-all hover:scale-[1.02] active:scale-[0.98] font-semibold text-primary-foreground bg-primary hover:bg-primary/90 shadow-sm"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "Generate"
              )}
            </Button>
          </div>
          
          <div className="ml-4 pointer-events-auto">
             <ModeToggle />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative touch-pan-y overflow-hidden h-full w-full">
        {error && (
          <div className="absolute top-24 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-top-4 fade-in">
            <Card className="bg-destructive/10 border-destructive backdrop-blur-sm">
              <CardContent className="flex items-center gap-2 p-3 text-destructive text-sm font-medium">
                <AlertCircle className="h-4 w-4" />
                {error}
              </CardContent>
            </Card>
          </div>
        )}

        {loading && !map ? (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/50 backdrop-blur-sm z-30">
             <div className="flex flex-col items-center gap-4 p-8 animate-in fade-in zoom-in duration-500">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <p className="text-xl font-medium text-muted-foreground animate-pulse font-[family-name:var(--font-bricolage)]">
                   {genDuration > 8000 ? "Generating..." : "Analysing..."}
                </p>
                <p className="text-sm text-muted-foreground/60">
                  {genDuration >= 1000 ? (genDuration / 1000).toFixed(1) + 's' : genDuration + 'ms'}
                </p>
             </div>
           </div>
        ) : null}

        {map ? (
          <div className="absolute inset-0 z-0 animate-in fade-in duration-700">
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
              className="bg-transparent"
            >
              <Controls className="!bg-background/80 !border-border/40 !backdrop-blur-md !shadow-none !m-4 [&>button]:!border-border/40 [&>button:hover]:!bg-primary/20 [&>button]:!text-foreground/70" />
              <Background gap={30} size={1} color="currentColor" className="text-muted-foreground/20" />
            </ReactFlow>
            
            {showHint && (
               <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 fade-in duration-1000 delay-500 pointer-events-none">
                  <div className="flex flex-col items-center gap-2 text-primary">
<ArrowUpFromDot className="w-8 h-8 animate-bounce" />
                    <span className="text-sm font-semibold bg-background/80 backdrop-blur px-3 py-1 rounded-full border border-primary/20 shadow-lg">
                      Click a topic to expand
                    </span>
                    {/* <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="animate-bounce"
                    >
                        <path d="M12 5v13M5 12l7 7 7-7" />
                    </svg> */}
                  </div>
               </div>
            )}
          </div>
        ) : !loading ? (
          /* Hero Section (Empty State) */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
             <div className="max-w-3xl space-y-6 animate-in slide-in-from-bottom-8 fade-in duration-1000">
                <div className="inline-flex items-center justify-center p-2 bg-primary/10 rounded-full mb-4 ring-1 ring-primary/20">
                   <span className="px-3 py-1 text-xs font-semibold text-primary tracking-wide uppercase font-[family-name:var(--font-bricolage)]">
                     AI-Powered Learning
                   </span>
                </div>
                <h1 className="text-5xl md:text-7xl font-[family-name:var(--font-bricolage)] font-extrabold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
                   Master Any Topic <br/>
                   <span className="text-primary block mt-2">Visually.</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                   Enter a subject above to instantly generate an interactive roadmap. 
                   Explore structured paths, curated resources, and track your progress in one minimal interface.
                </p>
                
                {/* Visual decorative elements */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse duration-[5000ms]"></div>
             </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};