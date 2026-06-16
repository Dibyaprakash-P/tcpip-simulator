import { useNetwork, LAYERS } from '../context/NetworkContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import {
  FileText, ArrowDownUp, Network, Link2, Radio,
  Send, CheckCircle, XCircle, ChevronDown, ChevronRight
} from 'lucide-react';

const layerIcons = { 0: FileText, 1: ArrowDownUp, 2: Network, 3: Link2, 4: Radio };
const layerNames = ['Application', 'Transport', 'Network', 'Data Link', 'Physical'];
const dataUnits = ['DATA', 'SEGMENT', 'PACKET', 'FRAME', 'BITS'];

function getStepIcon(step) {
  if (step.type === 'transmit') return Send;
  if (step.type === 'check') return step.result === 'match' ? CheckCircle : XCircle;
  if (step.type === 'complete') return CheckCircle;
  return layerIcons[step.layerIndex] || FileText;
}

function getStepColor(step) {
  if (step.type === 'complete') return 'var(--success)';
  if (step.type === 'check' && step.result === 'match') return 'var(--success)';
  if (step.type === 'check' && step.result === 'mismatch') return 'var(--danger)';
  if (step.type === 'transmit') return 'var(--muted-accent)';
  return 'var(--accent)';
}

function getStepLabel(step) {
  if (step.type === 'transmit') return 'Transmission';
  if (step.type === 'complete') return 'Complete';
  if (step.type === 'check') return 'MAC Check';
  if (step.layerIndex >= 0 && step.layerIndex <= 4) return layerNames[step.layerIndex];
  return 'Step';
}

function getStepSublabel(step) {
  if (step.type === 'encap' && step.layerIndex >= 0) return `→ ${dataUnits[step.layerIndex]}`;
  if (step.type === 'deencap' && step.layerIndex >= 0 && step.layerIndex < 4)
    return `${dataUnits[step.layerIndex + 1]} → ${dataUnits[step.layerIndex]}`;
  return '';
}

function PacketDetails({ packet }) {
  if (!packet) return null;
  return (
    <div className="mt-2 space-y-1 text-[10px] font-mono">
      {packet.macHeader && (
        <div className="p-1.5 rounded" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--layer-4)' }} className="font-semibold">MAC</span>
          <span className="ml-2" style={{ color: 'var(--text-3)' }}>
            {packet.macHeader.srcMAC?.slice(0, 8)}… → {packet.macHeader.dstMAC?.slice(0, 8)}…
          </span>
        </div>
      )}
      {packet.ipHeader && (
        <div className="p-1.5 rounded" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--layer-3)' }} className="font-semibold">IP</span>
          <span className="ml-2" style={{ color: 'var(--text-3)' }}>
            {packet.ipHeader.srcIP} → {packet.ipHeader.dstIP} | TTL:{packet.ipHeader.ttl}
          </span>
        </div>
      )}
      {packet.tcpHeader && (
        <div className="p-1.5 rounded" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--layer-2)' }} className="font-semibold">TCP</span>
          <span className="ml-2" style={{ color: 'var(--text-3)' }}>
            :{packet.tcpHeader.srcPort} → :{packet.tcpHeader.dstPort} | {packet.tcpHeader.flags}
          </span>
        </div>
      )}
      <div className="p-1.5 rounded" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
        <span style={{ color: 'var(--layer-1)' }} className="font-semibold">DATA</span>
        <span className="ml-2" style={{ color: 'var(--text-2)' }}>
          {packet.asBits ? '01101000 01100101 01101100…' : `"${packet.data}"`}
        </span>
      </div>
    </div>
  );
}

export default function SimulationTimeline() {
  const { state, dispatch } = useNetwork();
  const { history, phase, selectedHistoryStep } = state;
  const scrollRef = useRef(null);
  const [expandedStep, setExpandedStep] = useState(null);

  // Auto-scroll to latest step
  useEffect(() => {
    if (scrollRef.current && history.length > 0) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [history.length]);

  // Toggle expand on click
  const toggleStep = (stepId) => {
    setExpandedStep(prev => prev === stepId ? null : stepId);
    dispatch({ type: 'SET_SELECTED_HISTORY_STEP', payload: stepId === expandedStep ? null : stepId });
  };

  const isIdle = phase === 'idle';

  if (isIdle && history.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="panel-heading">
          Simulation Flow
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-4">
          <div style={{ color: 'var(--text-3)' }} className="text-2xl">⟶</div>
          <p style={{ color: 'var(--text-3)' }} className="text-[11px] leading-relaxed">
            Configure sender, receiver, and data above, then press <strong style={{ color: 'var(--text-2)' }}>Play</strong> to start the simulation.
          </p>
          <div className="w-full space-y-2 mt-4">
            {LAYERS.map((layer, idx) => {
              const Icon = layerIcons[idx];
              return (
                <div
                  key={layer}
                  className="flex items-center gap-2.5 p-2 rounded-lg"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                >
                  <Icon size={14} style={{ color: 'var(--text-3)' }} />
                  <div>
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--text-2)' }}>
                      L{5 - idx} — {layer}
                    </div>
                    <div className="text-[9px]" style={{ color: 'var(--text-3)' }}>
                      {dataUnits[idx]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="panel-heading">
        <span>Simulation Flow</span>
        <span
          className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded"
          style={{
            background: phase === 'complete' ? 'var(--success-dim)' : 'var(--accent-dim)',
            color: phase === 'complete' ? 'var(--success)' : 'var(--accent)',
            border: `1px solid ${phase === 'complete' ? 'rgba(125,140,110,0.2)' : 'rgba(196,99,79,0.2)'}`,
          }}
        >
          {history.length} steps
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative">
        {/* Timeline vertical line */}
        <div
          className="absolute left-[14px] top-2 bottom-2 w-px"
          style={{ background: 'var(--border)' }}
        />

        <div className="flex flex-col gap-0.5 py-1">
          {history.map((step, idx) => {
            const Icon = getStepIcon(step);
            const color = getStepColor(step);
            const isLast = idx === history.length - 1;
            const isExpanded = expandedStep === step.id;
            const isCurrentlyActive = isLast && phase !== 'complete' && phase !== 'idle';

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.02 }}
                className="relative pl-9 pr-1"
              >
                {/* Dot */}
                <div
                  className="absolute left-[10px] top-[10px] w-[10px] h-[10px] rounded-full z-10"
                  style={{
                    background: isCurrentlyActive ? 'transparent' : color,
                    border: `2px solid ${color}`,
                    boxShadow: isCurrentlyActive ? `0 0 6px ${color}40` : 'none',
                  }}
                >
                  {isCurrentlyActive && (
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ background: color }}
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.4, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                </div>

                {/* Step Card */}
                <div
                  className="rounded-lg p-2 cursor-pointer transition-all"
                  style={{
                    background: isExpanded ? 'var(--bg-surface)' : 'transparent',
                    border: isExpanded ? '1px solid var(--border-hover)' : '1px solid transparent',
                  }}
                  onClick={() => toggleStep(step.id)}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      size={12}
                      style={{ color, flexShrink: 0 }}
                    />
                    <span className="text-[10px] font-semibold" style={{ color: 'var(--text-1)' }}>
                      {getStepLabel(step)}
                    </span>
                    {getStepSublabel(step) && (
                      <span className="text-[9px] font-mono" style={{ color: 'var(--text-3)' }}>
                        {getStepSublabel(step)}
                      </span>
                    )}
                    <div className="ml-auto" style={{ color: 'var(--text-3)' }}>
                      {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                    </div>
                  </div>

                  <p className="text-[9px] mt-0.5 leading-tight" style={{ color: 'var(--text-3)' }}>
                    {step.message}
                  </p>

                  {/* Expanded details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <PacketDetails packet={step.packet} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Completion summary */}
      <AnimatePresence>
        {phase === 'complete' && (
          <motion.div
            className="mt-auto p-2.5 rounded-lg"
            style={{
              background: 'var(--success-dim)',
              border: '1px solid rgba(125,140,110,0.2)',
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2">
              <CheckCircle size={14} style={{ color: 'var(--success)' }} />
              <span className="text-[11px] font-semibold" style={{ color: 'var(--success)' }}>
                Transmission Complete
              </span>
            </div>
            <p className="text-[9px] mt-1" style={{ color: 'var(--text-3)' }}>
              Click any step above to review details.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
