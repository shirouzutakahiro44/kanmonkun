import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, Line, RadialGradient, Rect, Stop } from 'react-native-svg';

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  twinklePhase: number;
  twinkleSpeed: number;
};

const POINT_COUNT = 46;
const LINK_DISTANCE_RATIO = 0.16;
const BASE_SPEED = 6;

function createPoints(width: number, height: number): Point[] {
  return Array.from({ length: POINT_COUNT }).map(() => {
    const angle = Math.random() * Math.PI * 2;
    const speed = BASE_SPEED * (0.4 + Math.random() * 0.9);
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 1 + Math.random() * 1.6,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.6 + Math.random() * 0.8,
    };
  });
}

// 宇宙空間に浮かぶ点が緩やかに動き、近い点同士だけを線で結ぶ背景。
// 星の数は少なめに保ち、全画面の常時レンダリング負荷を抑えている。
export function SpaceBackground() {
  const { width, height } = useWindowDimensions();
  const pointsRef = useRef<Point[]>([]);
  const boundsRef = useRef({ width, height });
  const lastTsRef = useRef<number | null>(null);
  const [, tick] = useState(0);

  if (pointsRef.current.length === 0 && width > 0 && height > 0) {
    pointsRef.current = createPoints(width, height);
  }
  boundsRef.current = { width, height };

  useEffect(() => {
    let raf: number;
    const step = (ts: number) => {
      const last = lastTsRef.current ?? ts;
      const dt = Math.min((ts - last) / 1000, 0.1);
      lastTsRef.current = ts;
      const { width: w, height: h } = boundsRef.current;

      if (w > 0 && h > 0) {
        for (const p of pointsRef.current) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < 0) {
            p.x = 0;
            p.vx *= -1;
          } else if (p.x > w) {
            p.x = w;
            p.vx *= -1;
          }
          if (p.y < 0) {
            p.y = 0;
            p.vy *= -1;
          } else if (p.y > h) {
            p.y = h;
            p.vy *= -1;
          }
          p.twinklePhase += p.twinkleSpeed * dt;
        }
        tick((n) => (n + 1) % 1_000_000);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (width <= 0 || height <= 0) return null;

  const points = pointsRef.current;
  const linkDistance = Math.hypot(width, height) * LINK_DISTANCE_RATIO;
  const lines = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const a = points[i];
      const b = points[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < linkDistance) {
        const opacity = (1 - d / linkDistance) * 0.55;
        lines.push(
          <Line
            key={`${i}-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="#7C93FF"
            strokeWidth={1}
            strokeOpacity={opacity}
          />
        );
      }
    }
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="bgGlow" cx="30%" cy="18%" r="85%">
            <Stop offset="0%" stopColor="#1B1B4A" stopOpacity={1} />
            <Stop offset="55%" stopColor="#0B0E28" stopOpacity={1} />
            <Stop offset="100%" stopColor="#04050F" stopOpacity={1} />
          </RadialGradient>
          <RadialGradient id="nebulaPurple" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#5B3AA0" stopOpacity={0.35} />
            <Stop offset="100%" stopColor="#5B3AA0" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="nebulaBlue" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#2A4FBF" stopOpacity={0.3} />
            <Stop offset="100%" stopColor="#2A4FBF" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        <Rect x={0} y={0} width={width} height={height} fill="url(#bgGlow)" />
        <Circle
          cx={width * 0.18}
          cy={height * 0.16}
          r={Math.max(width, height) * 0.35}
          fill="url(#nebulaPurple)"
        />
        <Circle
          cx={width * 0.85}
          cy={height * 0.78}
          r={Math.max(width, height) * 0.4}
          fill="url(#nebulaBlue)"
        />

        {lines}

        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.r}
            fill="#EAF0FF"
            opacity={0.55 + 0.45 * Math.sin(p.twinklePhase)}
          />
        ))}
      </Svg>
    </View>
  );
}
