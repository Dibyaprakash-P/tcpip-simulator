import { useState, useEffect, useCallback } from 'react';
import { NetworkProvider, useNetwork } from './context/NetworkContext';
import { motion, AnimatePresence } from 'framer-motion';
import NetworkCanvas from './components/NetworkCanvas';
import SimulationTimeline from './components/SimulationTimeline';
import ControlPanel from './components/ControlPanel';
import LayerStack from './components/LayerStack';
import DeviceManager from './components/DeviceManager';
import SimulationHistory from './components/SimulationHistory';
import { saveSimulation } from './services/api';
import { CheckCircle, Send, ArrowRight, Sparkles, History } from 'lucide-react';

function SuccessBanner({ packet, sender, receiver }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="overflow-hidden"
    >
      <div
        className="relative px-5 py-4"
        style={{
          background: 'linear-gradient(135deg, rgba(125,140,110,0.15) 0%, rgba(125,140,110,0.05) 50%, rgba(196,99,79,0.05) 100%)',
          borderTop: '2px solid rgba(125,140,110,0.4)',
        }}
      >
        {/* Animated shimmer overlay */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(125,140,110,0.08) 50%, transparent 100%)',
          }}
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 2, repeat: 2, ease: 'easeInOut' }}
        />

        {/* Floating sparkle particles */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute pointer-events-none"
            style={{
              left: `${15 + i * 18}%`,
              top: '20%',
              color: 'var(--success)',
              opacity: 0,
            }}
            animate={{
              y: [0, -20, -10],
              opacity: [0, 0.8, 0],
              scale: [0.5, 1.2, 0.5],
            }}
            transition={{
              duration: 1.5,
              delay: 0.2 + i * 0.15,
              ease: 'easeOut',
            }}
          >
            <Sparkles size={10} />
          </motion.div>
        ))}

        <div className="relative flex items-center gap-4">
          {/* Success icon with pulse */}
          <motion.div
            className="relative shrink-0"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(125,140,110,0.3), rgba(125,140,110,0.15))',
                border: '1.5px solid rgba(125,140,110,0.5)',
              }}
            >
              <CheckCircle size={20} style={{ color: 'var(--success)' }} />
            </div>
            {/* Pulse ring */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ border: '1.5px solid var(--success)' }}
              animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
              transition={{ duration: 1.2, repeat: 2, ease: 'easeOut' }}
            />
          </motion.div>

          {/* Message content */}
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-2"
            >
              <span
                className="text-[13px] font-bold tracking-wide"
                style={{ color: 'var(--success)' }}
              >
                ✨ Transmission Successful!
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 }}
              className="flex items-center gap-2 mt-1.5 flex-wrap"
            >
              {/* Sender → Receiver route */}
              <div className="flex items-center gap-1.5">
                <Send size={10} style={{ color: 'var(--accent)' }} />
                <span className="text-[10px] font-semibold" style={{ color: 'var(--text-2)' }}>
                  {sender?.name || 'Sender'}
                </span>
                <ArrowRight size={10} style={{ color: 'var(--text-3)' }} />
                <span className="text-[10px] font-semibold" style={{ color: 'var(--text-2)' }}>
                  {receiver?.name || 'Receiver'}
                </span>
              </div>

              <span className="text-[10px]" style={{ color: 'var(--text-3)' }}>•</span>

              {/* Data pill */}
              <motion.div
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
                style={{
                  background: 'rgba(125,140,110,0.15)',
                  border: '1px solid rgba(125,140,110,0.3)',
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 300 }}
              >
                <span className="text-[10px] font-mono font-semibold" style={{ color: 'var(--success)' }}>
                  "{packet?.data}"
                </span>
              </motion.div>

              <span className="text-[10px]" style={{ color: 'var(--text-3)' }}>•</span>

              {/* Stats */}
              <span className="text-[9px] font-mono" style={{ color: 'var(--text-3)' }}>
                5 layers traversed
              </span>
            </motion.div>
          </div>

          {/* Right side badge */}
          <motion.div
            className="shrink-0 px-3 py-1.5 rounded-lg"
            style={{
              background: 'rgba(125,140,110,0.12)',
              border: '1px solid rgba(125,140,110,0.25)',
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
          >
            <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--success)' }}>
              Delivered
            </div>
            <div className="text-[8px] font-mono mt-0.5" style={{ color: 'var(--text-3)' }}>
              {receiver?.ip || '—'}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function AppContent() {
  const { state, dispatch } = useNetwork();
  const { phase, message, packet, devices, senderId, receiverId } = state;
  const sender = devices.find(d => d.id === senderId);
  const receiver = devices.find(d => d.id === receiverId);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Auto-save completed simulations to MongoDB
  const handleSave = useCallback(async (simData) => {
    await saveSimulation(simData);
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (state.completedSimulation) {
      handleSave(state.completedSimulation);
      dispatch({ type: 'CLEAR_COMPLETED_SIMULATION' });
    }
  }, [state.completedSimulation, handleSave, dispatch]);

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: 'var(--bg-base)' }}>
      {/* ═══ Top Control Bar ═══ */}
      <ControlPanel
        onToggleHistory={() => setHistoryOpen((prev) => !prev)}
        historyOpen={historyOpen}
      />

      {/* ═══ Main Layout ═══ */}
      <div className="flex-1 flex overflow-hidden">
        {/* ── History Panel (left edge) ── */}
        <SimulationHistory
          isOpen={historyOpen}
          onClose={() => setHistoryOpen(false)}
          refreshTrigger={refreshTrigger}
        />

        {/* ── Left Panel: Simulation Timeline ── */}
        <aside
          className="w-[320px] shrink-0 p-3 overflow-hidden flex flex-col"
          style={{ borderRight: '1px solid var(--border)' }}
        >
          <SimulationTimeline />
        </aside>

        {/* ── Center: Network Canvas ── */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 relative">
            <NetworkCanvas />
          </div>

          {/* ── Success Banner (shown on completion) ── */}
          <AnimatePresence>
            {phase === 'complete' && (
              <SuccessBanner packet={packet} sender={sender} receiver={receiver} />
            )}
          </AnimatePresence>

          {/* Status Message Bar — hidden when complete (success banner shows instead) */}
          {phase !== 'complete' && (
            <div
              className="shrink-0 px-4 py-2"
              style={{
                background: 'var(--bg-raised)',
                borderTop: '1px solid var(--border)',
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={message}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-2.5"
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{
                      background:
                        phase === 'idle' ? 'var(--text-3)' :
                        phase === 'checking' ? 'var(--muted-accent)' :
                        'var(--accent)',
                    }}
                  />
                  <span className="text-[11px] font-mono truncate" style={{ color: 'var(--text-3)' }}>
                    {message || 'Ready — configure and start the simulation'}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </main>

        {/* ── Right Panel: Layer Stack & Device Manager ── */}
        <aside
          className="w-[270px] shrink-0 p-3 overflow-y-auto"
          style={{ borderLeft: '1px solid var(--border)' }}
        >
          <div className="mb-3">
            <div className="panel-heading">
              TCP/IP Layers
            </div>
          </div>
          <LayerStack />

          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
            <DeviceManager />
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <NetworkProvider>
      <AppContent />
    </NetworkProvider>
  );
}
