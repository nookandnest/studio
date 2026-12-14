import { Canvas } from "@react-three/fiber";
import {
  Grid,
  OrbitControls,
  TransformControls,
  GizmoHelper,
  GizmoViewport,
} from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";
import { FurniturePart, useEditorStore } from "../store/editorStore";

function SteelMember({ part }: { part: FurniturePart }) {
  const selectedId = useEditorStore((state) => state.selectedId);
  const selectPart = useEditorStore((state) => state.selectPart);
  const updatePart = useEditorStore((state) => state.updatePart);
  const mode = useEditorStore((state) => state.transformMode);

  const groupRef = useRef<THREE.Group>(null);
  const selected = selectedId === part.id;

  const geometry = (
    <group
      ref={groupRef}
      position={part.position}
      rotation={part.rotation}
      onClick={(event) => {
        event.stopPropagation();
        selectPart(part.id);
      }}
    >
      <mesh castShadow receiveShadow>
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

      <lineSegments>
        <edgesGeometry
          args={[
            new THREE.BoxGeometry(
              part.length / 1000,
              part.height / 1000,
              part.width / 1000
            ),
          ]}
        />
        <lineBasicMaterial color={selected ? "#ffd18a" : "#48515b"} />
      </lineSegments>
    </group>
  );

  if (!selected) return geometry;

  return (
    <TransformControls
      mode={mode}
      onMouseUp={() => {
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
      }}
    >
      {geometry}
    </TransformControls>
  );
}

function Scene() {
  const parts = useEditorStore((state) => state.parts);
  const selectPart = useEditorStore((state) => state.selectPart);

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
        <SteelMember key={part.id} part={part} />
      ))}

      <mesh
        visible={false}
        onClick={() => selectPart(null)}
        position={[0, -0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial />
      </mesh>

      <OrbitControls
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
        camera={{ position: [4, 3, 5], fov: 45, near: 0.1, far: 1000 }}
        onPointerMissed={() => useEditorStore.getState().selectPart(null)}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      <div className="viewport-label">
        <span className="live-dot" />
        3D WORKSPACE
      </div>

      <div className="viewport-units">Units: millimetres</div>
    </div>
  );
}
