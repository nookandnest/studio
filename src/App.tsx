import {
  Box,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Crosshair,
  Cuboid,
  FilePlus2,
  FolderOpen,
  Grid3X3,
  Layers3,
  Move3D,
  Rotate3D,
  Save,
  Settings2,
  Trash2,
} from "lucide-react";
import Viewport from "./components/Viewport";
import { FurniturePart, useEditorStore } from "./store/editorStore";

function formatPosition(value: number) {
  return Math.round(value * 1000);
}

function PropertyField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="property-field">
      <span>{label}</span>
      <input
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function PropertiesPanel({ part }: { part: FurniturePart | undefined }) {
  const updatePart = useEditorStore((state) => state.updatePart);

  if (!part) {
    return (
      <div className="empty-properties">
        <Cuboid size={28} />
        <p>Nothing selected</p>
        <span>Select a component to inspect its properties.</span>
      </div>
    );
  }

  const updatePosition = (axis: number, value: number) => {
    const position = [...part.position] as FurniturePart["position"];
    position[axis] = value / 1000;
    updatePart(part.id, { position });
  };

  const updateDimension = (
    key: "length" | "width" | "height",
    value: number
  ) => {
    updatePart(part.id, { [key]: Math.max(1, value) });
  };

  return (
    <div className="properties-content">
      <div className="property-section">
        <div className="section-heading">IDENTITY</div>
        <label className="property-field stacked">
          <span>Name</span>
          <input
            value={part.name}
            onChange={(event) =>
              updatePart(part.id, { name: event.target.value })
            }
          />
        </label>
        <div className="info-row">
          <span>Material</span>
          <strong>{part.material}</strong>
        </div>
        <div className="info-row">
          <span>Profile</span>
          <strong>{part.profile}</strong>
        </div>
      </div>

      <div className="property-section">
        <div className="section-heading">DIMENSIONS · MM</div>
        <PropertyField
          label="Length"
          value={part.length}
          onChange={(v) => updateDimension("length", v)}
        />
        <PropertyField
          label="Width"
          value={part.width}
          onChange={(v) => updateDimension("width", v)}
        />
        <PropertyField
          label="Height"
          value={part.height}
          onChange={(v) => updateDimension("height", v)}
        />
      </div>

      <div className="property-section">
        <div className="section-heading">POSITION · MM</div>
        {(["X", "Y", "Z"] as const).map((axis, index) => (
          <PropertyField
            key={axis}
            label={axis}
            value={formatPosition(part.position[index])}
            onChange={(v) => updatePosition(index, v)}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const parts = useEditorStore((state) => state.parts);
  const selectedId = useEditorStore((state) => state.selectedId);
  const selectedPart = parts.find((part) => part.id === selectedId);
  const addSteelMember = useEditorStore((state) => state.addSteelMember);
  const selectPart = useEditorStore((state) => state.selectPart);
  const removePart = useEditorStore((state) => state.removePart);
  const mode = useEditorStore((state) => state.transformMode);
  const setTransformMode = useEditorStore(
    (state) => state.setTransformMode
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <span>NOOK <b>&</b> NEST</span>
          <span className="brand-divider">/</span>
          <span className="product-name">STUDIO</span>
        </div>

        <div className="project-name">
          Untitled Project <ChevronDown size={14} />
          <span className="unsaved-dot" />
        </div>

        <div className="topbar-actions">
          <button className="icon-button" title="New project">
            <FilePlus2 size={16} />
          </button>
          <button className="icon-button" title="Open project">
            <FolderOpen size={16} />
          </button>
          <button className="icon-button" title="Save project">
            <Save size={16} />
          </button>
          <div className="topbar-divider" />
          <button className="help-button">
            <CircleHelp size={15} /> Help
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-panel">
          <div className="panel-title">
            <span>DESIGN</span>
            <Settings2 size={15} />
          </div>

          <button className="add-component" onClick={addSteelMember}>
            <span className="add-icon">+</span>
            Add steel member
          </button>

          <div className="library-shortcut">
            <Layers3 size={16} />
            <span>Component library</span>
            <ChevronRight size={14} />
          </div>

          <div className="panel-section-title">
            <span>SCENE HIERARCHY</span>
            <span>{parts.length}</span>
          </div>

          <div className="hierarchy-list">
            {parts.length === 0 ? (
              <div className="hierarchy-empty">
                Your scene is empty.
                <br />
                Add a component to begin.
              </div>
            ) : (
              parts.map((part) => (
                <button
                  key={part.id}
                  className={`hierarchy-item ${
                    selectedId === part.id ? "active" : ""
                  }`}
                  onClick={() => selectPart(part.id)}
                >
                  <ChevronDown size={13} />
                  <Box size={15} />
                  <span>{part.name}</span>
                </button>
              ))
            )}
          </div>

          <div className="left-panel-footer">
            <Grid3X3 size={14} />
            <span>Grid snapping</span>
            <span className="status-pill">OFF</span>
          </div>
        </aside>

        <section className="center-panel">
          <div className="toolbar">
            <div className="tool-group">
              <button
                className={mode === "translate" ? "tool active" : "tool"}
                onClick={() => setTransformMode("translate")}
                title="Move"
              >
                <Move3D size={17} />
              </button>
              <button
                className={mode === "rotate" ? "tool active" : "tool"}
                onClick={() => setTransformMode("rotate")}
                title="Rotate"
              >
                <Rotate3D size={17} />
              </button>
            </div>

            <div className="toolbar-separator" />

            <button className="toolbar-label">
              <Crosshair size={15} /> Select
            </button>

            <div className="toolbar-spacer" />

            <span className="viewport-mode">PERSPECTIVE</span>
          </div>

          <Viewport />

          <footer className="bottom-bar">
            <span><span className="live-dot" /> READY</span>
            <span>{parts.length} COMPONENTS</span>
            <span>MM · KG · DEG</span>
          </footer>
        </section>

        <aside className="right-panel">
          <div className="panel-title">
            <span>PROPERTIES</span>
            <Settings2 size={15} />
          </div>

          <PropertiesPanel part={selectedPart} />

          {selectedPart && (
            <button
              className="delete-button"
              onClick={() => removePart(selectedPart.id)}
            >
              <Trash2 size={14} />
              Delete component
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
