import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History, Trash2, MonitorSmartphone, ArrowRight,
  CheckCircle, Clock, Database, ChevronDown, ChevronUp,
  Server, Laptop, Monitor, Smartphone, X
} from 'lucide-react';
import { fetchSimulations, deleteSimulation, clearHistory } from '../services/api';

function timeAgo(dateStr) {
  const now = Date.now();
  const past = new Date(dateStr).getTime();
  const diff = Math.max(0, now - past);
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function DeviceIcon({ name, size = 12 }) {
  const n = (name || '').toLowerCase();
  if (n.includes('server')) return <Server size={size} />;
  if (n.includes('laptop')) return <Laptop size={size} />;
  if (n.includes('phone') || n.includes('mobile')) return <Smartphone size={size} />;
  return <Monitor size={size} />;
}

function SimCard({ sim, onDelete, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      layout
    >
      <div
        className="group relative overflow-hidden rounded-lg cursor-pointer"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          transition: 'all 0.2s ease',
        }}
        onClick={() => setExpanded(!expanded)}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)';
          e.currentTarget.style.background = 'var(--bg-elevated)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.background = 'var(--bg-surface)';
        }}
      >
        {/* Success accent bar */}
        <div
          className="absolute left-0 top-0 bottom-0 w-[3px]"
          style={{
            background: sim.result === 'success'
              ? 'var(--success)'
              : 'var(--danger)',
          }}
        />

        <div className="px-3 py-2.5 pl-4">
          {/* Top row: time + status + device count */}
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Clock size={10} style={{ color: 'var(--text-3)' }} />
              <span className="text-[9px] font-mono" style={{ color: 'var(--text-3)' }}>
                {timeAgo(sim.timestamp)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Device count pill */}
              <div
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-full"
                style={{
                  background: 'var(--accent-dim)',
                  border: '1px solid rgba(196,99,79,0.2)',
                }}
              >
                <MonitorSmartphone size={8} style={{ color: 'var(--accent)' }} />
                <span className="text-[8px] font-bold" style={{ color: 'var(--accent)' }}>
                  {sim.deviceCount}
                </span>
              </div>
              {/* Status badge */}
              <div
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-full"
                style={{
                  background: sim.result === 'success'
                    ? 'var(--success-dim)'
                    : 'var(--danger-dim)',
                  border: `1px solid ${sim.result === 'success'
                    ? 'rgba(125,140,110,0.3)'
                    : 'rgba(160,64,64,0.3)'}`,
                }}
              >
                <CheckCircle
                  size={8}
                  style={{
                    color: sim.result === 'success' ? 'var(--success)' : 'var(--danger)',
                  }}
                />
                <span
                  className="text-[8px] font-bold uppercase"
                  style={{
                    color: sim.result === 'success' ? 'var(--success)' : 'var(--danger)',
                  }}
                >
                  {sim.result}
                </span>
              </div>
            </div>
          </div>

          {/* Route: Sender → Receiver */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <div className="flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              <DeviceIcon name={sim.senderName} size={11} />
              <span className="text-[10px] font-semibold" style={{ color: 'var(--text-2)' }}>
                {sim.senderName}
              </span>
            </div>
            <ArrowRight size={10} style={{ color: 'var(--text-3)' }} />
            <div className="flex items-center gap-1" style={{ color: 'var(--success)' }}>
              <DeviceIcon name={sim.receiverName} size={11} />
              <span className="text-[10px] font-semibold" style={{ color: 'var(--text-2)' }}>
                {sim.receiverName}
              </span>
            </div>
          </div>

          {/* Data pill */}
          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full max-w-full"
              style={{
                background: 'rgba(125,140,110,0.1)',
                border: '1px solid rgba(125,140,110,0.2)',
              }}
            >
              <Database size={8} style={{ color: 'var(--success)' }} />
              <span
                className="text-[9px] font-mono truncate"
                style={{ color: 'var(--text-2)', maxWidth: '140px' }}
              >
                "{sim.data}"
              </span>
            </div>
            <div className="ml-auto">
              {expanded
                ? <ChevronUp size={10} style={{ color: 'var(--text-3)' }} />
                : <ChevronDown size={10} style={{ color: 'var(--text-3)' }} />
              }
            </div>
          </div>
        </div>

        {/* Expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div
                className="px-4 py-2.5"
                style={{ borderTop: '1px solid var(--border)' }}
              >
                {/* IP / MAC Details */}
                <div className="space-y-1.5 mb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                      Sender IP
                    </span>
                    <span className="text-[9px] font-mono" style={{ color: 'var(--text-2)' }}>
                      {sim.senderIP}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                      Receiver IP
                    </span>
                    <span className="text-[9px] font-mono" style={{ color: 'var(--text-2)' }}>
                      {sim.receiverIP}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                      Steps
                    </span>
                    <span className="text-[9px] font-mono" style={{ color: 'var(--text-2)' }}>
                      {sim.stepCount || '—'}
                    </span>
                  </div>
                </div>

                {/* All devices list */}
                <div className="mb-2">
                  <span
                    className="text-[8px] uppercase tracking-wider block mb-1"
                    style={{ color: 'var(--text-3)' }}
                  >
                    All Devices ({sim.devices?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {(sim.devices || []).map((d, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded"
                        style={{
                          background: 'var(--bg-base)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <DeviceIcon name={d.name} size={8} />
                        <span className="text-[8px] font-medium" style={{ color: 'var(--text-2)' }}>
                          {d.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delete button */}
                <button
                  className="btn btn-danger w-full !py-1 !text-[9px]"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(sim._id);
                  }}
                >
                  <Trash2 size={10} />
                  Remove
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function SimulationHistory({ isOpen, onClose, refreshTrigger }) {
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchSimulations();
    setSimulations(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isOpen) load();
  }, [isOpen, load, refreshTrigger]);

  const handleDelete = async (id) => {
    await deleteSimulation(id);
    setSimulations((prev) => prev.filter((s) => s._id !== id));
  };

  const handleClear = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    await clearHistory();
    setSimulations([]);
    setConfirmClear(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 300, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="shrink-0 flex flex-col overflow-hidden h-full"
          style={{
            borderRight: '1px solid var(--border)',
            background: 'var(--bg-raised)',
          }}
        >
          {/* Header */}
          <div
            className="shrink-0 px-3 py-2.5 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-dim), transparent)',
                  border: '1px solid rgba(196,99,79,0.2)',
                }}
              >
                <History size={12} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <h2
                  className="text-[11px] font-bold tracking-wide"
                  style={{ color: 'var(--text-1)' }}
                >
                  History
                </h2>
                <p className="text-[8px]" style={{ color: 'var(--text-3)' }}>
                  {simulations.length} simulation{simulations.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {simulations.length > 0 && (
                <button
                  className={`btn !px-2 !py-1 !text-[9px] ${confirmClear ? 'btn-danger' : ''}`}
                  onClick={handleClear}
                  title="Clear all history"
                >
                  <Trash2 size={10} />
                  {confirmClear ? 'Confirm?' : 'Clear'}
                </button>
              )}
              <button
                className="btn !px-1.5 !py-1"
                onClick={onClose}
                title="Close history"
              >
                <X size={12} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2">
            {loading && simulations.length === 0 && (
              <div className="flex items-center justify-center py-8">
                <div
                  className="w-5 h-5 rounded-full border-2 animate-spin"
                  style={{
                    borderColor: 'var(--border)',
                    borderTopColor: 'var(--accent)',
                  }}
                />
              </div>
            )}

            {!loading && simulations.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-10 px-4 text-center"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-3"
                  style={{
                    background: 'linear-gradient(135deg, var(--bg-surface), var(--bg-elevated))',
                    border: '1px solid var(--border)',
                  }}
                >
                  <History size={24} style={{ color: 'var(--text-3)', opacity: 0.5 }} />
                </div>
                <p className="text-[11px] font-semibold mb-1" style={{ color: 'var(--text-2)' }}>
                  No simulations yet
                </p>
                <p className="text-[9px]" style={{ color: 'var(--text-3)' }}>
                  Run a TCP/IP simulation and it will appear here automatically
                </p>
              </motion.div>
            )}

            <AnimatePresence mode="popLayout">
              {simulations.map((sim, i) => (
                <SimCard
                  key={sim._id}
                  sim={sim}
                  index={i}
                  onDelete={handleDelete}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Footer stats */}
          {simulations.length > 0 && (
            <div
              className="shrink-0 px-3 py-2 flex items-center justify-between"
              style={{
                borderTop: '1px solid var(--border)',
                background: 'var(--bg-surface)',
              }}
            >
              <span className="text-[8px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                Total
              </span>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <CheckCircle size={8} style={{ color: 'var(--success)' }} />
                  <span className="text-[9px] font-mono font-bold" style={{ color: 'var(--success)' }}>
                    {simulations.filter(s => s.result === 'success').length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <X size={8} style={{ color: 'var(--danger)' }} />
                  <span className="text-[9px] font-mono font-bold" style={{ color: 'var(--danger)' }}>
                    {simulations.filter(s => s.result === 'failed').length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
