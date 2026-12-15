
import { useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Grid,
  OrbitControls,
  TransformControls,
  GizmoHelper,
  GizmoViewport,
} from "@react-three/drei";
import * as THREE from "three";
import {
  FurniturePart,
  useEditorStore,
} from "../store/editorStore";

function createProfileGeometry(part: FurniturePart) {
  const width = Math.max(1, part.width) / 1000;
  const height = Math.max(1, part.height) / 1000;
  const length = Math.max(1, part.length) / 1000;

  const maxThickness = Math.min(width, height) * 499;
  const thickness =
    Math.min(Math.max(0.1, part.wallThickness), maxThickness) / 1000;

  const shape = new THREE.Shape();

  if (part.profileType === "CHS") {
    const radius = Math.min(width, height) / 2;
    const innerRadius = Math.max(0.001, radius - thickness);

    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);

    const hole = new THREE.Path();
    hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  } else {
    const halfW = width / 2;
    const halfH = height / 2;

    const innerW = Math.max(0.001, halfW - thickness);
    const innerH = Math.max(0.001, halfH - thickness);

    shape.moveTo(-halfW, -halfH);
    shape.lineTo(halfW, -halfH);
    shape.lineTo(halfW, halfH);
    shape.lineTo(-halfW, halfH);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-innerW, -innerH);
    hole.lineTo(-innerW, innerH);
    hole.lineTo(innerW, innerH);
    hole.lineTo(innerW, -innerH);
    hole.closePath();

    shape.holes.push(hole);
  }

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
    curveSegments: 32,
    steps: 1,
  });

  // Centre the member along its length and orient its
  // longitudinal axis along world X.
  geometry.translate(0, 0, -length / 2);
  geometry.rotateY(Math.PI / 2);
  geometry.computeVertexNormals();

  return geometry;
}

type OrbitControlsHandle = {
  enabled: boolean;
};

function SteelMember({
  part,
  orbitRef,
}: {
  part: FurniturePart;
  orbitRef: React.RefObject<OrbitControlsHandle | null>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const transformRef = useRef<any>(null);

  const selected = useEditorStore(
    (state) => state.selectedId === part.id
  );

  const selectPart = useEditorStore((state) => state.selectPart);
  const updatePart = useEditorStore((state) => state.updatePart);
  const mode = useEditorStore((state) => state.transformMode);
  const gridSnap = useEditorStore((state) => state.gridSnap);
  const snapIncrement = useEditorStore((state) => state.snapIncrement);

  const geometry = useMemo(
    () => createProfileGeometry(part),
    [
      part.profileType,
      part.length,
      part.width,
      part.height,
      part.wallThickness,
    ]
  );

  const edges = useMemo(
    () => new THREE.EdgesGeometry(geometry, 25),
    [geometry]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      edges.dispose();
    };
  }, [geometry, edges]);

  const commitTransform = () => {
    const object = groupRef.current;
    if (!object) return;

    if (gridSnap && mode === "translate") {
      const snap = (value: number) =>
        Math.round(value / snapIncrement) * snapIncrement;

      object.position.set(
        snap(object.position.x),
        snap(object.position.y),
        snap(object.position.z)
      );
    }

    updatePart(part.id, {
      position: [
        object.position.x,
        object.position.y,
        object.position.z,
      ],
      rotation: [
        object.rotation.x,
        object.rotation.y,
        object.rotation.z,
      ],
    });
  };

  useEffect(() => {
    if (!selected) return;

    const controls = transformRef.current;
    if (!controls) return;

    const handleObjectChange = () => commitTransform();

    const handleMouseUp = () => {
      commitTransform();
    };

    const handleDraggingChanged = (event: { value: boolean }) => {
      if (orbitRef.current) {
        orbitRef.current.enabled = !event.value;
      }
    };

    controls.addEventListener("objectChange", handleObjectChange);
    controls.addEventListener("mouseUp", handleMouseUp);
    controls.addEventListener(
      "dragging-changed",
      handleDraggingChanged
    );

    return () => {
      controls.removeEventListener("objectChange", handleObjectChange);
      controls.removeEventListener("mouseUp", handleMouseUp);
      controls.removeEventListener(
        "dragging-changed",
        handleDraggingChanged
      );

      if (orbitRef.current) {
        orbitRef.current.enabled = true;
      }
    };
  }, [
    selected,
    part.id,
    updatePart,
    orbitRef,
    gridSnap,
    snapIncrement,
    mode,
  ]);

  const member = (
    <group
      ref={groupRef}
      position={part.position}
      rotation={part.rotation}
      userData={{ partId: part.id }}
    >
      <mesh
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerDown={(event) => {
          event.stopPropagation();
          selectPart(part.id);
        }}
      >
        <meshStandardMaterial
          color={selected ? "#e5a94b" : "#89949f"}
          metalness={0.78}
          roughness={0.32}
          side={THREE.DoubleSide}
        />
      </mesh>

      <lineSegments geometry={edges} raycast={() => null}>
        <lineBasicMaterial
          color={selected ? "#ffd18a" : "#48515b"}
        />
      </lineSegments>
    </group>
  );

  if (!selected) return member;

  return (
    <TransformControls
      ref={transformRef}
      mode={mode}
      size={0.85}
    >
      {member}
    </TransformControls>
  );
}

function Scene() {
  const parts = useEditorStore((state) => state.parts);
  const selectPart = useEditorStore((state) => state.selectPart);
  const orbitRef = useRef<any>(null);

  return (
    <>
      <color attach="background" args={["#171a20"]} />

      <ambientLight intensity={0.75} />

      <directionalLight
        position={[5, 8, 5]}
        intensity={2}
        castShadow
      />

      <Grid
        args={[20, 20]}
        cellSize={0.25}
        cellThickness={0.5}
        cellColor="#343a43"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#505965"
        fadeDistance={25}
        fadeStrength={1}
        infiniteGrid
      />

      <axesHelper args={[1.5]} />

      {parts.map((part) => (
        <SteelMember
          key={part.id}
          part={part}
          orbitRef={orbitRef}
        />
      ))}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
      />

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport
          axisColors={["#e46b6b", "#79bd87", "#6b9de4"]}
          labelColor="white"
        />
      </GizmoHelper>
    </>
  );
}

export default function Viewport() {
  return (
    <div className="viewport">
      <Canvas
        shadows
        camera={{
          position: [4, 3, 5],
          fov: 45,
          near: 0.1,
          far: 1000,
        }}
        onPointerMissed={() =>
          useEditorStore.getState().selectPart(null)
        }
      >
        <Scene />
      </Canvas>

      <div className="viewport-label">
        <span className="live-dot" />
        3D WORKSPACE
      </div>

      <div className="viewport-units">
        Units: millimetres
      </div>
    </div>
  );
}
