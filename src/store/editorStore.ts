import { create } from "zustand";

export type TransformMode = "translate" | "rotate";

export interface FurniturePart {
  id: string;
  name: string;
  material: string;
  profile: string;
  length: number;
  width: number;
  height: number;
  position: [number, number, number];
  rotation: [number, number, number];
}

interface EditorState {
  parts: FurniturePart[];
  selectedId: string | null;
  transformMode: TransformMode;

  addSteelMember: () => void;
  selectPart: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  updatePart: (id: string, updates: Partial<FurniturePart>) => void;
  removePart: (id: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  parts: [],
  selectedId: null,
  transformMode: "translate",

  addSteelMember: () =>
    set((state) => {
      const id = crypto.randomUUID();
      const count = state.parts.length + 1;

      return {
        parts: [
          ...state.parts,
          {
            id,
            name: `Steel Member ${count}`,
            material: "MS Steel",
            profile: "Square Hollow Section",
            length: 1000,
            width: 40,
            height: 40,
            position: [0, 0.5, 0],
            rotation: [0, 0, 0],
          },
        ],
        selectedId: id,
      };
    }),

  selectPart: (id) => set({ selectedId: id }),

  setTransformMode: (mode) => set({ transformMode: mode }),

  updatePart: (id, updates) =>
    set((state) => ({
      parts: state.parts.map((part) =>
        part.id === id ? { ...part, ...updates } : part
      ),
    })),

  removePart: (id) =>
    set((state) => ({
      parts: state.parts.filter((part) => part.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),
}));
