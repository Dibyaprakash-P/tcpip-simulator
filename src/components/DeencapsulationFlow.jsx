import { useNetwork, LAYERS } from '../context/NetworkContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Minus, FileText, ArrowDownUp, Network, Link2, Radio, Check } from 'lucide-react';

const layerDetails = [
  {
    icon: FileText,
    color: 'blue',
    title: 'Application Layer',
    action: 'Original data received',
    desc: 'The application processes the final payload',
    headerRemoved: null,
    dataUnit: 'DATA',
  },
  {
    icon: ArrowDownUp,
    color: 'purple',
    title: 'Transport Layer',
    action: 'Removing TCP Header',
    desc: 'Port matching verified — TCP header stripped, segment becomes data',
    headerRemoved: 'TCP Header',
    dataUnit: 'SEGMENT → DATA',
    check: 'Port 80 Match ✓',
  },
  {
    icon: Network,
    color: 'cyan',
    title: 'Network Layer',
    action: 'Removing IP Header',
    desc: 'IP destination verified — IP header stripped, packet becomes segment',
    headerRemoved: 'IP Header',
    dataUnit: 'PACKET → SEGMENT',
    check: 'IP Match ✓',
  },
  {
    icon: Link2,
    color: 'amber',
    title: 'Data Link Layer',
    action: 'Removing MAC Header',
    desc: 'MAC destination verified — MAC header stripped, frame becomes packet',
    headerRemoved: 'MAC Header',
    dataUnit: 'FRAME → PACKET',
    check: 'MAC Match ✓',
  },
  {
    icon: Radio,
    color: 'emerald',
    title: 'Physical Layer',
    action: 'Converting from Bits',
    desc: 'Electrical signals / bits decoded back into digital frame',
    headerRemoved: 'Bit Decoding',
    dataUnit: 'BITS → FRAME',
  },
];

const colorMap = {
  blue: { bg: 'bg-white/[0.08]', border: 'border-white/20', text: 'text-white', headerBg: 'bg-white/10' },
  purple: { bg: 'bg-white/[0.05]', border: 'border-neutral-400/20', text: 'text-neutral-200', headerBg: 'bg-white/[0.07]' },
  cyan: { bg: 'bg-white/[0.05]', border: 'border-neutral-400/20', text: 'text-neutral-300', headerBg: 'bg-white/[0.07]' },
  amber: { bg: 'bg-white/[0.04]', border: 'border-neutral-500/20', text: 'text-neutral-400', headerBg: 'bg-white/[0.05]' },
  emerald: { bg: 'bg-white/[0.03]', border: 'border-neutral-600/20', text: 'text-neutral-500', headerBg: 'bg-white/[0.04]' },
};

export default function DeencapsulationFlow() {
  const { state } = useNetwork();
  const { currentLayerIndex, packet } = state;

  // Reverse order: Physical (4) → Application (0)
  const reversedLayers = [...layerDetails].reverse();

  return (
    <div className="flex flex-col gap-0.5">
      <div className="text-center mb-2">
        <span className="text-[11px] text-white font-extrabold uppercase tracking-wider">
          Receiver — De-encapsulation
        </span>
        <p className="text-[9px] text-white/30 leading-none mt-0.5">Headers are peeled off at each layer</p>
      </div>

      {reversedLayers.map((layer, displayIdx) => {
        const colors = colorMap[layer.color];
        const Icon = layer.icon;
        const actualIdx = 4 - displayIdx; // Map back to original index
        const isActive = actualIdx === currentLayerIndex;
        const isDone = actualIdx > currentLayerIndex;
        const isPending = actualIdx < currentLayerIndex;

        return (
          <div key={layer.title}>
            <motion.div
              className={`rounded-lg border p-2.5 transition-all ${
                isActive
                  ? `${colors.bg} ${colors.border} shadow-[0_0_12px_rgba(255,255,255,0.06)]`
                  : isDone
                  ? `${colors.bg} ${colors.border} opacity-60`
                  : 'bg-white/[0.01] border-white/[0.04] opacity-35'
              }`}
              animate={{
                scale: isActive ? 1.01 : 1,
                opacity: isPending ? 0.35 : isDone ? 0.6 : 1,
              }}
            >
              <div className="flex items-start gap-2">
                <div className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${
                  isActive || isDone ? colors.bg : 'bg-white/[0.03]'
                }`}>
                  <Icon size={14} className={isActive || isDone ? colors.text : 'text-white/20'} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-bold ${isActive || isDone ? colors.text : 'text-white/30'}`}>
                      {layer.title}
                    </span>
                    {isDone && (
                      <span className="text-[7.5px] font-semibold px-1 py-0.2 rounded bg-neutral-350/10 text-neutral-300 border border-neutral-350/10">DONE</span>
                    )}
                    {isActive && (
                      <motion.span
                        className="text-[7.5px] font-semibold px-1 py-0.2 rounded bg-white/10 text-white border border-white/25"
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        ACTIVE
                      </motion.span>
                    )}
                  </div>
                  <p className={`text-[9.5px] mt-0.5 leading-tight ${isActive ? 'text-white/40 font-medium' : 'text-white/20'}`}>
                    {layer.desc}
                  </p>

                  {/* Header being removed */}
                  <AnimatePresence>
                    {isActive && layer.headerRemoved && (
                      <motion.div
                        className={`mt-1.5 flex items-center gap-1.5 px-1.5 py-1 rounded ${colors.headerBg} border ${colors.border}`}
                        initial={{ opacity: 1 }}
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <Minus size={9} className={colors.text} />
                        <span className={`text-[9.5px] font-bold ${colors.text}`}>
                          {layer.action}
                        </span>
                        <span className="text-[8.5px] text-white/30 ml-auto">
                          → {layer.dataUnit}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Decision logic check */}
                  <AnimatePresence>
                    {(isActive || isDone) && layer.check && (
                      <motion.div
                        className="mt-1.5 flex items-center gap-1"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <Check size={9} className="text-white" />
                        <span className="text-[9px] text-white font-medium">{layer.check}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Arrow between layers */}
            {displayIdx < 4 && (
              <div className="flex justify-center py-0.5">
                <ArrowUp size={11} className={`${
                  (4 - displayIdx) > currentLayerIndex ? 'text-white/30' : 'text-white/5'
                }`} />
              </div>
            )}
          </div>
        );
      })}

      {/* Data Visualization — unwrapping */}
      <motion.div
        className="mt-2 glass-card p-2.5"
      >
        <div className="text-[9px] text-white/30 font-bold uppercase tracking-wider mb-1.5">Visual Structure</div>
        <div className="flex flex-col gap-0.5">
          <AnimatePresence>
            {packet.macHeader && (
              <motion.div
                className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[8.5px] text-neutral-400 text-center font-mono"
                exit={{ scaleX: 0, opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                MAC Header
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {packet.ipHeader && (
              <motion.div
                className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 text-[8.5px] text-neutral-300 text-center font-mono mx-1"
                exit={{ scaleX: 0, opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                IP Header
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {packet.tcpHeader && (
              <motion.div
                className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/15 text-[8.5px] text-neutral-200 text-center font-mono mx-2"
                exit={{ scaleX: 0, opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                TCP Header
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            className="px-1.5 py-1 rounded bg-white/10 border border-white/20 text-[9px] text-white text-center font-mono mx-3"
            animate={{
              scale: currentLayerIndex === 0 ? [1, 1.03, 1] : 1,
            }}
            transition={{ duration: 1, repeat: currentLayerIndex === 0 ? Infinity : 0 }}
          >
            {packet.data}
          </motion.div>
        </div>
      </motion.div>

      {/* Final message */}
      <AnimatePresence>
        {currentLayerIndex === 0 && (
          <motion.div
            className="mt-2 glass-card p-2.5 text-center border-white/20"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-[10px] text-white font-bold leading-tight">
              ✅ Data received: &quot;{packet.data}&quot;
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
