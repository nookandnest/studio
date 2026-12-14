
import { useEffect, useRef } from "react";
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

  const selectedId = useEditorStore((state) => state.selectedId);
  const selectPart = useEditorStore((state) => state.selectPart);
  const updatePart = useEditorStore((state) => state.updatePart);
  const mode = useEditorStore((state) => state.transformMode);

  const selected = selectedId === part.id;

  // Commit the actual Three.js object's transform to the model.
  const commitTransform = () => {
    const object = groupRef.current;
    if (!object) return;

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

  // Listen to the real TransformControls lifecycle.
  useEffect(() => {
    if (!selected) return;

    const controls = transformRef.current;
    if (!controls) return;

    const handleMouseUp = () => {
      commitTransform();
    };

    const handleDraggingChanged = (event: { value: boolean }) => {
      if (orbitRef.current) {
        orbitRef.current.enabled = !event.value;
      }
    };

    controls.addEventListener("mouseUp", handleMouseUp);
    controls.addEventListener(
      "dragging-changed",
      handleDraggingChanged
    );

    return () => {
      controls.removeEventListener("mouseUp", handleMouseUp);
      controls.removeEventListener(
        "dragging-changed",
        handleDraggingChanged
      );

      if (orbitRef.current) {
        orbitRef.current.enabled = true;
      }
    };
  }, [selected, part.id, updatePart, orbitRef]);

  const member = (
    <group
      ref={groupRef}
      position={part.position}
      rotation={part.rotation}
      userData={{ partId: part.id }}
    >
      <mesh
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          selectPart(part.id);
        }}
      >
        <boxGeometry
          args={[
            part.length / 1000,
            part.height / 1000,
            part.width / 1000,
          ]}
        />
        <meshStandardMaterial
          color={selected ? "#e5a94b" : "#89949f"}
          metalness={0.78}
          roughness={0.32}
        />
      </mesh>

      <lineSegments raycast={() => null}>
        <edgesGeometry
          args={[
            new THREE.BoxGeometry(
              part.length / 1000,
              part.height / 1000,
              part.width / 1000
            ),
          ]}
        />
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

      {/* Click empty viewport space to deselect. */}
      <mesh
        visible={false}
        position={[0, -100, 0]}
        onClick={() => selectPart(null)}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial />
      </mesh>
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
