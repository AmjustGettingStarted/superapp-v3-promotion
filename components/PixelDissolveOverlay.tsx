'use client';

import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';

export interface DissolveOrigin {
  /** Normalized horizontal coordinate [0..1], left to right */
  x: number;
  /** Normalized vertical coordinate [0..1], bottom to top (WebGL UV space) */
  y: number;
}

interface PixelDissolveOverlayProps {
  origin: DissolveOrigin;
  duration?: number;
  onOpaqueReady: () => void;
  onComplete: () => void;
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTransition;
  uniform vec2 uResolution;
  uniform float uPixelSize;
  uniform float uTime;
  uniform vec2 uOrigin;
  uniform vec3 uBaseColor;
  uniform vec3 uEdgeDark;
  uniform vec3 uEdgeBright;
  varying vec2 vUv;

  // Classic 3D Perlin noise (self-contained, adapted from Loader-main)
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  vec3 fade(vec3 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

  float cnoise(vec3 P) {
    vec3 Pi0 = floor(P);
    vec3 Pi1 = Pi0 + vec3(1.0);
    Pi0 = mod(Pi0, 289.0);
    Pi1 = mod(Pi1, 289.0);
    vec3 Pf0 = fract(P);
    vec3 Pf1 = Pf0 - vec3(1.0);
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
    vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = Pi0.zzzz;
    vec4 iz1 = Pi1.zzzz;

    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0);
    vec4 ixy1 = permute(ixy + iz1);

    vec4 gx0 = ixy0 / 7.0;
    vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
    gx0 = fract(gx0);
    vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
    vec4 sz0 = step(gz0, vec4(0.0));
    gx0 -= sz0 * (step(0.0, gx0) - 0.5);
    gy0 -= sz0 * (step(0.0, gy0) - 0.5);

    vec4 gx1 = ixy1 / 7.0;
    vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
    gx1 = fract(gx1);
    vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
    vec4 sz1 = step(gz1, vec4(0.0));
    gx1 -= sz1 * (step(0.0, gx1) - 0.5);
    gy1 -= sz1 * (step(0.0, gy1) - 0.5);

    vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
    vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
    vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
    vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
    vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
    vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
    vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
    vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

    vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g100, g100), dot(g010, g010), dot(g110, g110)));
    g000 *= norm0.x;
    g100 *= norm0.y;
    g010 *= norm0.z;
    g110 *= norm0.w;
    vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g101, g101), dot(g011, g011), dot(g111, g111)));
    g001 *= norm1.x;
    g101 *= norm1.y;
    g011 *= norm1.z;
    g111 *= norm1.w;

    float n000 = dot(g000, Pf0);
    float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
    float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
    float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
    float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
    float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
    float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
    float n111 = dot(g111, Pf1);

    vec3 fade_xyz = fade(Pf0);
    float n_z = mix(mix(n000, n100, fade_xyz.x), mix(n010, n110, fade_xyz.x), fade_xyz.y);
    float n_dz = mix(mix(n001, n101, fade_xyz.x), mix(n011, n111, fade_xyz.x), fade_xyz.y);
    return 2.2 * mix(n_z, n_dz, fade_xyz.z);
  }

  void main() {
    vec2 grid = max(uResolution / max(uPixelSize, 1.0), vec2(1.0));
    vec2 pixelatedUv = floor(vUv * grid) / grid;

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 correctedUv = (pixelatedUv - 0.5) * vec2(aspect, 1.0) + 0.5;
    vec2 correctedOrigin = (uOrigin - 0.5) * vec2(aspect, 1.0) + 0.5;

    float dx = max(
      abs(correctedOrigin.x - (0.5 - 0.5 * aspect)),
      abs(correctedOrigin.x - (0.5 + 0.5 * aspect))
    );
    float dy = max(correctedOrigin.y, 1.0 - correctedOrigin.y);
    float maxDistance = max(length(vec2(dx, dy)), 0.001);

    vec2 displacedUv = correctedUv + cnoise(vec3(correctedUv * 5.0, uTime * 0.1));
    float strength = cnoise(vec3(displacedUv * 5.0, uTime * 0.2));

    float d = length(correctedUv - correctedOrigin);
    float normalizedDistance = d / maxDistance;

    float radialMask = normalizedDistance * 10.5 + (1.0 - uTransition) * 1.8 - 13.8 * uTransition;
    float rawStrength = strength + radialMask;
    strength = clamp(rawStrength, 0.0, 1.0);

    float edge = smoothstep(0.0, 0.7, rawStrength) * smoothstep(2.6, 0.7, rawStrength);
    edge *= min(uTransition * 6.0, 1.0);

    vec3 edgeColor = mix(uEdgeDark, uEdgeBright, sin(uTime * 3.0) * 0.5 + 0.5);
    vec3 rimHighlight = mix(edgeColor, vec3(0.98, 0.96, 1.0), 0.3);
    vec3 planeColor = mix(uBaseColor, rimHighlight, clamp(edge * 1.8, 0.0, 1.0));
    float finalAlpha = max(strength, clamp(edge * 1.35, 0.0, 1.0));

    gl_FragColor = vec4(planeColor, finalAlpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function PixelDissolveOverlay({
  origin,
  duration = 1.35,
  onOpaqueReady,
  onComplete,
}: PixelDissolveOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasOpacity, setCanvasOpacity] = useState(0);
  const onOpaqueReadyRef = useRef(onOpaqueReady);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onOpaqueReadyRef.current = onOpaqueReady;
    onCompleteRef.current = onComplete;
  }, [onOpaqueReady, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onOpaqueReadyRef.current();
      onCompleteRef.current();
      return;
    }

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    }) || canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    });

    if (!gl) {
      onOpaqueReadyRef.current();
      onCompleteRef.current();
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      onOpaqueReadyRef.current();
      onCompleteRef.current();
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onOpaqueReadyRef.current();
      onCompleteRef.current();
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onOpaqueReadyRef.current();
      onCompleteRef.current();
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const uTransitionLoc = gl.getUniformLocation(program, 'uTransition');
    const uResolutionLoc = gl.getUniformLocation(program, 'uResolution');
    const uPixelSizeLoc = gl.getUniformLocation(program, 'uPixelSize');
    const uTimeLoc = gl.getUniformLocation(program, 'uTime');
    const uOriginLoc = gl.getUniformLocation(program, 'uOrigin');
    const uBaseColorLoc = gl.getUniformLocation(program, 'uBaseColor');
    const uEdgeDarkLoc = gl.getUniformLocation(program, 'uEdgeDark');
    const uEdgeBrightLoc = gl.getUniformLocation(program, 'uEdgeBright');

    // Ice Lavender (#F5F1FF), Royal Purple (#4820A8), Electric Violet (#7139ED)
    gl.uniform3f(uBaseColorLoc, 245 / 255, 241 / 255, 1);
    gl.uniform3f(uEdgeDarkLoc, 0.2824, 0.1255, 0.6588);
    gl.uniform3f(uEdgeBrightLoc, 0.4431, 0.2235, 0.9294);
    gl.uniform2f(uOriginLoc, origin.x, origin.y);

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolutionLoc, width, height);
      gl.uniform1f(uPixelSizeLoc, 14.0 * dpr);
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    let transitionVal = 0.0;
    const startTime = performance.now();
    let rafId = 0;
    let isCancelled = false;

    const renderFrame = () => {
      if (isCancelled) return;
      const elapsedSec = (performance.now() - startTime) * 0.001;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTransitionLoc, transitionVal);
      gl.uniform1f(uTimeLoc, elapsedSec);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    // Phase 1: Quick fade to opaque ice lavender veil (~130ms), switch Features underneath, then dissolve outward
    const fadeRaf = requestAnimationFrame(() => setCanvasOpacity(1));
    let dissolveAnim: { stop: () => void } | null = null;

    const phaseTimer = setTimeout(() => {
      if (isCancelled) return;
      onOpaqueReadyRef.current();

      dissolveAnim = animate(0, 1, {
        duration,
        ease: [0.45, 0, 0.55, 1],
        onUpdate: (latest) => {
          transitionVal = latest;
        },
        onComplete: () => {
          if (!isCancelled) {
            onCompleteRef.current();
          }
        },
      });
    }, 100);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(fadeRaf);
      clearTimeout(phaseTimer);
      dissolveAnim?.stop();
      window.removeEventListener('resize', syncSize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [duration, origin.x, origin.y]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        opacity: canvasOpacity,
        transition: 'opacity 120ms ease-out',
      }}
      className="pointer-events-none absolute inset-0 z-40 h-full w-full"
    />
  );
}
