
import { create } from "zustand";

export type TransformMode = "translate" | "rotate" | "scale";
export type ProfileType = "SHS" | "RHS" | "CHS";

export interface FurniturePart {
  id: string;
  name: string;
  material: string;
  profile: string;
  profileType: ProfileType;
  length: number;
  width: number;
  height: number;
  wallThickness: number;
  position: [number, number, number];
  rotation: [number, number, number];
}

interface EditorState {
  parts: FurniturePart[];
  selectedId: string | null;
  transformMode: TransformMode;
  gridSnap: boolean;
  snapIncrement: number;

  addSteelMember: () => void;
  selectPart: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  setGridSnap: (enabled: boolean) => void;
  setSnapIncrement: (value: number) => void;
  updatePart: (id: string, updates: Partial<FurniturePart>) => void;
  removePart: (id: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  parts: [],
  selectedId: null,
  transformMode: "translate",
  gridSnap: false,
  snapIncrement: 0.01,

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
            profileType: "SHS",
            length: 1000,
            width: 40,
            height: 40,
            wallThickness: 2,
            position: [0, 0.5, 0],
            rotation: [0, 0, 0],
          },
        ],
        selectedId: id,
      };
    }),

  selectPart: (id) => set({ selectedId: id }),

  setTransformMode: (mode) => set({ transformMode: mode }),

  setGridSnap: (enabled) => set({ gridSnap: enabled }),

  setSnapIncrement: (value) =>
    set({ snapIncrement: Math.max(0.001, value) }),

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
