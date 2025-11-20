
import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Image, Html, Float, Sparkles, Environment, MeshTransmissionMaterial, PerspectiveCamera, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface MenuItem {
  image: string;
  link: string;
  title: string;
  description: string;
}

interface InfiniteMenuProps {
  items: MenuItem[];
}

interface SphereItemProps {
  item: MenuItem;
  position: [number, number, number];
  rotation: [number, number, number];
  onHover: (status: boolean) => void;
}

const SphereItem: React.FC<SphereItemProps> = ({ item, position, rotation, onHover }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHover] = useState(false);
  const imageRef = useRef<any>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Smooth hover scale
      const targetScale = hovered ? 1.1 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 8);
      
      // Gentle independent float
      groupRef.current.position.y += Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.001;
    }
    
    if (imageRef.current && imageRef.current.material) {
        // Brighten and saturate on hover, dim when idle
        imageRef.current.material.zoom = hovered ? 1.05 : 1;
        imageRef.current.material.grayscale = hovered ? 0 : 0.6;
        imageRef.current.material.color.lerp(new THREE.Color(hovered ? "#ffffff" : "#aaaaaa"), delta * 5);
    }

    if (ringRef.current) {
        // Ring rotation effect
        ringRef.current.rotation.z += delta * 0.5;
        ringRef.current.scale.lerp(new THREE.Vector3(hovered ? 1.1 : 1, hovered ? 1.1 : 1, 1), delta * 5);
    }
  });

  const handlePointerOver = (e: any) => {
    e.stopPropagation(); 
    setHover(true); 
    onHover(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: any) => {
    setHover(false);
    onHover(false);
    document.body.style.cursor = 'default';
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={(e) => { e.stopPropagation(); window.open(item.link, '_blank'); }}
    >
      {/* Visual Anchor Line to Center */}
      <mesh position={[0, 0, -1]} rotation={[Math.PI / 2, 0, 0]}>
         <cylinderGeometry args={[0.002, 0.002, 2, 8]} />
         <meshBasicMaterial color="white" transparent opacity={0.15} />
      </mesh>

      {/* Glassy Background Circle */}
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[0.55, 64]} />
        <meshPhysicalMaterial 
            color="#ffffff"
            transmission={0.5}
            roughness={0.1}
            metalness={0.1}
            transparent
            opacity={0.5}
        />
      </mesh>
      
      {/* Animated Ring Border */}
      <mesh ref={ringRef} position={[0, 0, 0.01]}>
        <ringGeometry args={[0.52, 0.53, 64]} />
        <meshBasicMaterial color={hovered ? "#ffffff" : "#ffffff"} transparent opacity={hovered ? 0.8 : 0.2} />
      </mesh>

      {/* Item Image */}
      <Image 
        ref={imageRef}
        url={item.image} 
        scale={[1, 1]} 
        transparent 
        side={THREE.DoubleSide} 
        radius={0.5}
        toneMapped={false} 
      />

      {/* CLEAN POPUP DESIGN */}
      <Html
        transform
        scale={1} 
        position={[0, -0.7, 0.1]} 
        style={{ 
            opacity: hovered ? 1 : 0,
            transform: `translate3d(-50%, 0, 0) scale(${hovered ? 1 : 0.9})`,
            transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
            pointerEvents: 'none'
        }}
        zIndexRange={[100, 0]}
      >
        <div className="flex flex-col items-center">
            {/* Connecting Line */}
            <div className="w-[1px] h-6 bg-white/60 mb-0 shadow-[0_0_10px_white]"></div>
            
            {/* Clean White Card */}
            <div className="bg-white/95 backdrop-blur-xl px-6 py-4 rounded-sm shadow-[0_10px_30px_-5px_rgba(0,0,0,0.2)] min-w-[200px] text-center border border-white/40">
                <h3 className="text-gray-900 font-bold text-xs uppercase tracking-[0.2em] mb-2">{item.title}</h3>
                <div className="h-[1px] w-8 bg-gray-300 mx-auto mb-3"></div>
                <p className="text-[10px] text-gray-500 font-medium font-sans leading-relaxed">{item.description}</p>
            </div>
        </div>
      </Html>
    </group>
  );
};

const MenuCrystal: React.FC<{ items: MenuItem[], onHover: (status: boolean) => void }> = ({ items, onHover }) => {
  const crystalRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const populatedItems = useMemo(() => {
      if (items.length === 0) return [];
      let res = [...items];
      while (res.length < 10) res = [...res, ...items]; 
      return res.slice(0, 12); 
  }, [items]);

  const layout = useMemo(() => {
    const phi = Math.PI * (3 - Math.sqrt(5)); 
    const radius = 4; // Slightly wider radius for cleaner look

    return populatedItems.map((item, i) => {
       const y = 1 - (i / (populatedItems.length - 1)) * 2; 
       const radiusAtY = Math.sqrt(1 - y * y); 
       const theta = phi * i; 

       const x = Math.cos(theta) * radiusAtY;
       const z = Math.sin(theta) * radiusAtY;

       const pos = new THREE.Vector3(x * radius, y * radius, z * radius);
       
       const dummy = new THREE.Object3D();
       dummy.position.copy(pos);
       dummy.lookAt(0, 0, 0); 
       dummy.rotateY(Math.PI); 

       return {
         item,
         pos: [pos.x, pos.y, pos.z] as [number, number, number],
         rot: [dummy.rotation.x, dummy.rotation.y, dummy.rotation.z] as [number, number, number]
       };
    });
  }, [populatedItems]);

  useFrame((state) => {
      if (coreRef.current) {
          const t = state.clock.elapsedTime;
          const pulse = 1 + Math.sin(t * 1.5) * 0.02;
          coreRef.current.scale.set(pulse, pulse, pulse);
          // Gentle rotation of the core structure
          if (crystalRef.current) {
             crystalRef.current.rotation.y = Math.sin(t * 0.1) * 0.1;
          }
      }
  });

  return (
    <group ref={crystalRef}>
        {/* --- PURE CRYSTAL SPHERE --- */}
        
        {/* 1. Optical Glass Shell (Cleaner, Clearer) */}
        <mesh>
            <sphereGeometry args={[2.8, 64, 64]} />
            <MeshTransmissionMaterial 
                backside
                samples={6} // Higher quality
                thickness={0.5} // Thinner glass for clarity
                chromaticAberration={0.15} // Minimal aberration for a clean look
                anisotropy={0.1}
                distortion={0.1} // Less distortion
                distortionScale={0.1}
                temporalDistortion={0.0}
                iridescence={0.5}
                iridescenceIOR={1.3}
                iridescenceThicknessRange={[0, 800]}
                roughness={0.02} // Very polished
                clearcoat={1}
                color="#ffffff"
            />
        </mesh>

        {/* 2. Pure Light Core */}
        <mesh ref={coreRef}>
            <sphereGeometry args={[1.4, 32, 32]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={0.8} />
        </mesh>
        {/* Inner Glow Halo */}
        <mesh scale={[1.6, 1.6, 1.6]}>
             <sphereGeometry args={[1, 32, 32]} />
             <meshBasicMaterial color="#ccfbf1" transparent opacity={0.1} side={THREE.BackSide} depthWrite={false} />
        </mesh>

        {/* 3. Elegant Particles */}
        <Sparkles count={80} scale={5} size={3} speed={0.3} opacity={0.4} color="#ffffff" />

        {/* --- ORBITING ITEMS --- */}
        {layout.map((obj, i) => (
            <SphereItem 
                key={i} 
                item={obj.item} 
                position={obj.pos} 
                rotation={obj.rot} 
                onHover={onHover}
            />
        ))}
    </group>
  );
};

const InfiniteMenu: React.FC<InfiniteMenuProps> = ({ items }) => {
  const [hovering, setHovering] = useState(false);

  return (
    <div className="relative w-full h-full bg-transparent overflow-hidden">
        
        {/* --- UI OVERLAY --- */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 flex flex-col justify-between p-8 md:p-16">
            
            {/* Header */}
            <div className="flex flex-col items-center text-center space-y-4 mt-4">
                <div className="flex items-center gap-4 opacity-60">
                    <div className="h-[1px] w-8 bg-gray-800"></div>
                    <span className="text-xs font-mono tracking-[0.4em] text-gray-600 uppercase">Interactive Showroom</span>
                    <div className="h-[1px] w-8 bg-gray-800"></div>
                </div>
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-gray-800 to-gray-400 drop-shadow-sm">
                    SELECTED WORKS
                </h2>
                <p className="max-w-md text-xs md:text-sm font-medium text-gray-500 leading-relaxed">
                    Une collection immersive de nos réalisations digitales. 
                    Manipulez l'espace pour explorer chaque projet sous tous ses angles.
                </p>
            </div>

            {/* Footer Info */}
            <div className="flex justify-between items-end">
                <div className="flex flex-col gap-2 text-[10px] font-mono font-bold text-gray-400 tracking-widest uppercase">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                        <span>Drag to Rotate</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                        <span>Click to Expand</span>
                    </div>
                </div>

                <div className="hidden md:block text-right text-[10px] font-mono text-gray-300">
                    Rendered in WebGL<br/>
                    Gemini AI Powered
                </div>
            </div>
        </div>

        {/* --- 3D SCENE --- */}
        <div className="absolute inset-0 z-0 cursor-move">
            <Canvas gl={{ antialias: true, alpha: true }}>
                <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={40} />
                
                {/* Clean Studio Environment */}
                <Environment preset="studio" /> 
                
                {/* Lighting Setup for Clarity */}
                <pointLight position={[10, 10, 10]} intensity={1} color="#ffffff" />
                <pointLight position={[-10, -5, -10]} intensity={0.5} color="#d1fae5" />
                <ambientLight intensity={0.8} />

                <OrbitControls 
                    autoRotate={!hovering} 
                    autoRotateSpeed={0.8} 
                    enableZoom={false} 
                    enablePan={false} 
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={2 * Math.PI / 3}
                    enableDamping
                    dampingFactor={0.05}
                />

                <Float 
                    speed={1.5} 
                    rotationIntensity={0.1} 
                    floatIntensity={0.5} 
                    floatingRange={[-0.1, 0.1]}
                >
                    <MenuCrystal items={items} onHover={setHovering} />
                </Float>
                
                {/* Depth Particles */}
                <Sparkles count={150} scale={18} size={1.5} speed={0.2} opacity={0.3} color="#ffffff" />
            </Canvas>
        </div>
    </div>
  );
};

export default InfiniteMenu;
