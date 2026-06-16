import { useNetwork, LAYERS } from '../context/NetworkContext';
import { motion } from 'framer-motion';
import {
  Globe, ArrowDownUp, Network, Link2, Radio,
  ArrowDown, ArrowUp
} from 'lucide-react';

const layerIcons = [Globe, ArrowDownUp, Network, Link2, Radio];
const layerVars = ['--layer-1', '--layer-2', '--layer-3', '--layer-4', '--layer-5'];
const dataNames = ['DATA', 'SEGMENT', 'PACKET', 'FRAME', 'BITS'];

const layerDescriptions = [
  'HTTP, FTP, SMTP — application protocols',
  'TCP/UDP — ports, flow control',
  'IP — logical addressing, routing',
  'MAC/Ethernet — physical addressing',
  'Electrical signals, bit transmission',
];

export default function LayerStack() {
  const { state } = useNetwork();
  const { phase, currentLayerIndex, direction } = state;
  const isActive = phase === 'encapsulating' || phase === 'deencapsulating';

  return (
    <div className="flex flex-col gap-1.5">
      {/* Direction Indicator */}
      {isActive && (
        <div className="flex items-center justify-center gap-1.5 mb-1">
          {direction === 'down' ? (
            <>
              <ArrowDown size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-[10px] font-medium" style={{ color: 'var(--accent)' }}>
                Encapsulating ↓
              </span>
            </>
          ) : (
            <>
              <ArrowUp size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-[10px] font-medium" style={{ color: 'var(--accent)' }}>
                De-encapsulating ↑
              </span>
            </>
          )}
        </div>
      )}

      {LAYERS.map((layer, idx) => {
        const Icon = layerIcons[idx];
        const layerColor = `var(${layerVars[idx]})`;
        const isCurrentLayer = isActive && currentLayerIndex === idx;
        const isPastLayer = isActive && (
          (direction === 'down' && idx < currentLayerIndex) ||
          (direction === 'up' && idx > currentLayerIndex)
        );

        return (
          <motion.div
            key={layer}
            className="relative rounded-lg p-2.5 transition-all duration-200"
            style={{
              background: isCurrentLayer ? 'var(--bg-surface)' : 'transparent',
              border: isCurrentLayer
                ? '1px solid var(--border-hover)'
                : isPastLayer
                ? '1px solid var(--border)'
                : '1px solid transparent',
              opacity: isPastLayer ? 0.5 : isCurrentLayer || !isActive ? 1 : 0.35,
            }}
            animate={{ scale: isCurrentLayer ? 1.01 : 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {/* Active left accent */}
            {isCurrentLayer && (
              <motion.div
                className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full"
                style={{ background: layerColor }}
                layoutId="activeLayerBar"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            )}

            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded flex items-center justify-center"
                style={{
                  background: isCurrentLayer || isPastLayer
                    ? `color-mix(in srgb, ${layerColor} 15%, transparent)`
                    : 'var(--bg-surface)',
                }}
              >
                <Icon
                  size={13}
                  style={{
                    color: isCurrentLayer || isPastLayer ? layerColor : 'var(--text-3)',
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wide"
                    style={{
                      color: isCurrentLayer ? layerColor : isPastLayer ? 'var(--text-3)' : 'var(--text-3)',
                    }}
                  >
                    L{5 - idx} — {layer}
                  </span>
                  <span
                    className="text-[9px] font-mono px-1 py-0.5 rounded"
                    style={{
                      background: isCurrentLayer ? `color-mix(in srgb, ${layerColor} 15%, transparent)` : 'transparent',
                      color: isCurrentLayer ? layerColor : 'var(--text-3)',
                    }}
                  >
                    {dataNames[idx]}
                  </span>
                </div>
                <p className="text-[9px] mt-0.5 leading-tight" style={{ color: 'var(--text-3)' }}>
                  {layerDescriptions[idx]}
                </p>
              </div>
            </div>

            {/* Processing indicator */}
            {isCurrentLayer && (
              <motion.div
                className="mt-1.5 flex items-center gap-1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full animate-pulse-soft"
                  style={{ background: layerColor }}
                />
                <span className="text-[9px]" style={{ color: 'var(--text-3)' }}>Processing…</span>
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
