import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

export const ArtisticBackground: React.FC<{ scrollRef: React.MutableRefObject<number> }> = ({ scrollRef }) => {
    const groupRef = useRef<THREE.Group>(null);
    const nucleusRef = useRef<THREE.Mesh>(null);
    const ring1Ref = useRef<THREE.Mesh>(null);
    const ring2Ref = useRef<THREE.Mesh>(null);
    const ring3Ref = useRef<THREE.Mesh>(null);
    const { viewport } = useThree();

    // Smooth scroll tracking
    const smoothScroll = useRef(0);

    useFrame((state, delta) => {
        // Manual dampening instead of MathUtils.damp to avoid potential errors
        const dampSpeed = 4 * delta;
        smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, scrollRef.current, dampSpeed);

        const scroll = smoothScroll.current;
        const t = state.clock.elapsedTime;

        if (groupRef.current) {
            // Continuous Path Interpolation
            const states = [
                { t: 0, x: 0, y: 0, z: 0, s: 1.1, rx: 0, ry: 0 },
                { t: 0.3, x: viewport.width * 0.25, y: -1, z: -3, s: 0.8, rx: 0.5, ry: 1 },
                { t: 0.6, x: -viewport.width * 0.25, y: -1.5, z: -2, s: 0.7, rx: 2.0, ry: 3.5 },
                { t: 0.85, x: -viewport.width * 0.3, y: 3, z: -8, s: 0.3, rx: 1.5, ry: 2.5 },
                { t: 1.0, x: 0, y: -2, z: -4, s: 0.6, rx: 2.5, ry: 4.5 }
            ];

            let target = states[0];

            for (let i = 0; i < states.length - 1; i++) {
                if (scroll >= states[i].t && scroll <= states[i + 1].t) {
                    const s1 = states[i];
                    const s2 = states[i + 1];
                    const factor = (scroll - s1.t) / (s2.t - s1.t);
                    const ease = factor < 0.5 ? 4 * factor * factor * factor : 1 - Math.pow(-2 * factor + 2, 3) / 2;

                    target = {
                        t: scroll,
                        x: THREE.MathUtils.lerp(s1.x, s2.x, ease),
                        y: THREE.MathUtils.lerp(s1.y, s2.y, ease),
                        z: THREE.MathUtils.lerp(s1.z, s2.z, ease),
                        s: THREE.MathUtils.lerp(s1.s, s2.s, ease),
                        rx: THREE.MathUtils.lerp(s1.rx, s2.rx, ease),
                        ry: THREE.MathUtils.lerp(s1.ry, s2.ry, ease),
                    };
                    break;
                } else if (scroll > states[states.length - 1].t) {
                    target = states[states.length - 1];
                }
            }

            groupRef.current.position.set(target.x, target.y, target.z);
            groupRef.current.scale.setScalar(target.s);
            groupRef.current.rotation.x = target.rx + Math.sin(t * 0.1) * 0.1;
            groupRef.current.rotation.y = target.ry + t * 0.05;
        }

        if (nucleusRef.current) {
            const pulse = 1 + Math.sin(t * 1.5) * 0.05 + scroll * 0.2;
            nucleusRef.current.scale.setScalar(pulse);
            nucleusRef.current.rotation.x = t * 0.2;
            nucleusRef.current.rotation.y = t * 0.3;
        }

        if (ring1Ref.current) {
            ring1Ref.current.rotation.x = t * 0.5 + scroll * 10;
            ring1Ref.current.rotation.z = Math.sin(t * 0.5) * 0.5;
        }

        if (ring2Ref.current) {
            ring2Ref.current.rotation.y = t * 0.1 + scroll * 2;
            ring2Ref.current.rotation.x = Math.cos(t * 0.2) * 0.3;
        }

        if (ring3Ref.current) {
            ring3Ref.current.rotation.z = -t * 0.1 + scroll * 3;
            ring3Ref.current.rotation.x = t * 0.1;
        }
    });

    return (
        <group ref={groupRef}>
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>

                <mesh ref={nucleusRef}>
                    <sphereGeometry args={[1.4, 64, 64]} />
                    <meshPhysicalMaterial
                        color="#ffffff"
                        emissive="#1a1a1a"
                        emissiveIntensity={0.1}
                        envMapIntensity={5}
                        clearcoat={1}
                        clearcoatRoughness={0}
                        metalness={1}
                        roughness={0}
                    />
                </mesh>

                <mesh ref={ring1Ref}>
                    <torusGeometry args={[2.4, 0.05, 32, 100]} />
                    <meshPhysicalMaterial
                        color="#d4d4d8"
                        metalness={1}
                        roughness={0.1}
                        clearcoat={1}
                        envMapIntensity={4}
                        emissive="#52525b"
                        emissiveIntensity={0.2}
                    />
                </mesh>

                <mesh ref={ring2Ref}>
                    <torusGeometry args={[3.8, 0.8, 64, 128]} />
                    <MeshTransmissionMaterial
                        backside
                        samples={8}
                        resolution={1024}
                        distortion={0.2}
                        distortionScale={0.3}
                        temporalDistortion={0.1}
                        iridescence={1}
                        iridescenceIOR={1.2}
                        transmission={1}
                        roughness={0}
                        thickness={3.0}
                        chromaticAberration={0.5}
                        anisotropy={0.5}
                        envMapIntensity={3}
                        color="#ffffff"
                        toneMapped={false}
                    />
                </mesh>

                <mesh ref={ring3Ref}>
                    <torusKnotGeometry args={[5.5, 0.08, 128, 16, 2, 3]} />
                    <meshStandardMaterial
                        color="#e4e4e7"
                        wireframe
                        transparent
                        opacity={0.15}
                        blending={THREE.AdditiveBlending}
                        side={THREE.DoubleSide}
                    />
                </mesh>

            </Float>
        </group>
    );
};
