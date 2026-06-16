import { useNetwork } from '../context/NetworkContext';
import DeviceNode from './DeviceNode';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

export default function NetworkCanvas() {
  const { state } = useNetwork();
  const { devices, senderId, receiverId, phase, transmissionProgress, checkResults } = state;

  const sender = devices.find(d => d.id === senderId);

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.15, 2.5));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.15, 0.3));
  const handleZoomReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  // Mouse wheel zoom
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setZoom(z => Math.min(Math.max(z + delta, 0.3), 2.5));
  }, []);

  // Middle-click pan
  const handlePointerDown = useCallback((e) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      isPanning.current = true;
      panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }, [pan]);

  const handlePointerMove = useCallback((e) => {
    if (isPanning.current) {
      setPan({
        x: e.clientX - panStart.current.x,
        y: e.clientY - panStart.current.y,
      });
    }
  }, []);

  const handlePointerUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  // Center offset for device nodes (half of node width/height)
  const cx = 60;
  const cy = 45;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden"
      style={{ background: 'var(--bg-base)' }}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Zoom Controls */}
      <div
        className="absolute top-3 right-3 z-20 flex flex-col gap-1"
      >
        <button onClick={handleZoomIn} className="btn !p-1.5 !rounded-md" title="Zoom In">
          <ZoomIn size={14} />
        </button>
        <button onClick={handleZoomOut} className="btn !p-1.5 !rounded-md" title="Zoom Out">
          <ZoomOut size={14} />
        </button>
        <button onClick={handleZoomReset} className="btn !p-1.5 !rounded-md" title="Reset View">
          <Maximize2 size={14} />
        </button>
        <div
          className="text-center text-[9px] font-mono mt-0.5"
          style={{ color: 'var(--text-3)' }}
        >
          {Math.round(zoom * 100)}%
        </div>
      </div>

      {/* Zoomable/Pannable container */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
          willChange: 'transform',
        }}
      >
        {/* Grid Background */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#b8a088" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Connection Lines — always use device state positions */}
        <svg className="absolute inset-0 w-[2000px] h-[2000px] pointer-events-none">
          {sender && devices.filter(d => d.id !== senderId).map(dev => (
            <g key={`line-${dev.id}`}>
              <line
                x1={sender.x + cx}
                y1={sender.y + cy}
                x2={dev.x + cx}
                y2={dev.y + cy}
                stroke="rgba(184, 160, 136, 0.12)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {/* Animated signal */}
              {(phase === 'transmitting') && (
                <motion.circle
                  r="4"
                  fill="var(--accent)"
                  animate={{
                    cx: [sender.x + cx, dev.x + cx],
                    cy: [sender.y + cy, dev.y + cy],
                    opacity: [1, 1, 0.4],
                  }}
                  transition={{
                    duration: 1.5,
                    ease: 'easeInOut',
                    repeat: transmissionProgress < 100 ? Infinity : 0,
                  }}
                />
              )}
            </g>
          ))}
        </svg>

        {/* Broadcast Wave */}
        <AnimatePresence>
          {phase === 'transmitting' && sender && (
            <motion.div
              className="absolute rounded-full pointer-events-none"
              style={{
                left: sender.x + cx - 20,
                top: sender.y + cy - 20,
                width: 40,
                height: 40,
                border: '1.5px solid var(--accent)',
                opacity: 0.3,
              }}
              initial={{ scale: 1, opacity: 0.3 }}
              animate={{ scale: 8, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>

        {/* Device Nodes */}
        <AnimatePresence>
          {devices.map(dev => (
            <DeviceNode
              key={dev.id}
              device={dev}
              isSender={dev.id === senderId}
              isReceiver={dev.id === receiverId}
              checkResult={checkResults[dev.id]}
              isTransmitting={phase === 'transmitting'}
              zoom={zoom}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
