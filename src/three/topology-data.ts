export type TopoNode = {
  id: string;
  kind: 'router' | 'host';
  pos: [number, number, number];
  label: string;
};

export type TopoLink = { id: string; from: string; to: string; links: number };

export type TopoPath = { id: string; color: number; nodes: string[] };

/** Illustrative topology used only to explain the paper's concepts. */
export const TOPO_NODES: TopoNode[] = [
  { id: 'S1', kind: 'host', pos: [-7.4, -1.4, 1.6], label: 'منبع' },
  { id: 'R1', kind: 'router', pos: [-4.6, 0.2, 0.2], label: 'مسیریاب' },
  { id: 'R2', kind: 'router', pos: [-2.1, 1.9, -1.5], label: 'مسیریاب' },
  { id: 'R3', kind: 'router', pos: [-2.0, -1.5, 1.9], label: 'مسیریاب' },
  { id: 'R4', kind: 'router', pos: [1.1, 1.2, -2.1], label: 'مسیریاب' },
  { id: 'R5', kind: 'router', pos: [1.3, -1.8, 0.9], label: 'مسیریاب' },
  { id: 'R6', kind: 'router', pos: [3.9, 0.7, 1.5], label: 'مسیریاب' },
  { id: 'R7', kind: 'router', pos: [4.1, -1.5, -1.9], label: 'مسیریاب' },
  { id: 'D1', kind: 'host', pos: [7.1, 0.1, 0.3], label: 'مقصد' },
];

export const TOPO_LINKS: TopoLink[] = [
  { id: 'S1-R1', from: 'S1', to: 'R1', links: 1 },
  { id: 'R1-R2', from: 'R1', to: 'R2', links: 1 },
  { id: 'R1-R3', from: 'R1', to: 'R3', links: 1 },
  { id: 'R2-R3', from: 'R2', to: 'R3', links: 1 },
  { id: 'R2-R4', from: 'R2', to: 'R4', links: 1 },
  { id: 'R2-R5', from: 'R2', to: 'R5', links: 1 },
  { id: 'R3-R5', from: 'R3', to: 'R5', links: 1 },
  { id: 'R3-R4', from: 'R3', to: 'R4', links: 1 },
  { id: 'R4-R6', from: 'R4', to: 'R6', links: 1 },
  { id: 'R4-R7', from: 'R4', to: 'R7', links: 1 },
  { id: 'R5-R6', from: 'R5', to: 'R6', links: 1 },
  { id: 'R5-R7', from: 'R5', to: 'R7', links: 1 },
  { id: 'R6-D1', from: 'R6', to: 'D1', links: 1 },
  { id: 'R7-D1', from: 'R7', to: 'D1', links: 1 },
];

export const TOPO_PATHS: TopoPath[] = [
  { id: 'P1', color: 0x53d6d0, nodes: ['S1', 'R1', 'R2', 'R4', 'R6', 'D1'] },
  { id: 'P2', color: 0x8499ff, nodes: ['S1', 'R1', 'R3', 'R5', 'R7', 'D1'] },
  { id: 'P3', color: 0xe4ad70, nodes: ['S1', 'R1', 'R2', 'R5', 'R6', 'D1'] },
];

export const nodeById = (id: string) => TOPO_NODES.find((n) => n.id === id)!;

export const linkKeyFor = (a: string, b: string) => {
  const l = TOPO_LINKS.find((k) => (k.from === a && k.to === b) || (k.from === b && k.to === a));
  return l ? l.id : null;
};
