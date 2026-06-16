import { useNetwork, LAYERS } from '../context/NetworkContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, Plus, FileText, ArrowDownUp, Network, Link2, Radio } from 'lucide-react';

const layerDetails = [
  {
    icon: FileText,
    color: 'blue',
    title: 'Application Layer',
    action: 'Preparing raw data',
    desc: 'The application generates the data payload (e.g., HTTP request)',
    headerAdded: null,
    dataUnit: 'DATA',
  },
  {
    icon: ArrowDownUp,
    color: 'purple',
    title: 'Transport Layer',
    action: 'Adding TCP Header',
    desc: 'Adds source/destination ports, sequence numbers, and control flags',
    headerAdded: 'TCP Header',
    dataUnit: 'SEGMENT',
  },
  {
    icon: Network,
    color: 'cyan',
    title: 'Network Layer',
    action: 'Adding IP Header',
    desc: 'Adds source/destination IP addresses, TTL, and protocol type',
    headerAdded: 'IP Header',
    dataUnit: 'PACKET',
  },
  {
    icon: Link2,
    color: 'amber',
    title: 'Data Link Layer',
    action: 'Adding MAC Header',
    desc: 'Adds source/destination MAC addresses and EtherType',
    headerAdded: 'MAC Header',
    dataUnit: 'FRAME',
  },
  {
    icon: Radio,
    color: 'emerald',
    title: 'Physical Layer',
    action: 'Converting to Bits',
    desc: 'Transforms the frame into electrical signals or radio waves',
    headerAdded: 'Bit Encoding',
    dataUnit: 'BITS',
  },
];

const colorMap = {
  blue: { bg: 'bg-white/[0.08]', border: 'border-white/20', text: 'text-white', headerBg: 'bg-white/10' },
  purple: { bg: 'bg-white/[0.05]', border: 'border-neutral-400/20', text: 'text-neutral-200', headerBg: 'bg-white/[0.07]' },
  cyan: { bg: 'bg-white/[0.05]', border: 'border-neutral-400/20', text: 'text-neutral-300', headerBg: 'bg-white/[0.07]' },
  amber: { bg: 'bg-white/[0.04]', border: 'border-neutral-500/20', text: 'text-neutral-450', headerBg: 'bg-white/[0.05]' },
  emerald: { bg: 'bg-white/[0.03]', border: 'border-neutral-600/20', text: 'text-neutral-500', headerBg: 'bg-white/[0.04]' },
};

export default function EncapsulationFlow() {
  const { state } = useNetwork();
  const { currentLayerIndex, packet } = state;

  return (
    <div className="flex flex-col gap-0.5">
      <div className="text-center mb-2">
        <span className="text-[11px] text-white font-extrabold uppercase tracking-wider">
          Sender — Encapsulation
        </span>
        <p className="text-[9px] text-white/30 leading-none mt-0.5">Data is wrapped at each layer</p>
      </div>

      {layerDetails.map((layer, idx) => {
        const colors = colorMap[layer.color];
        const Icon = layer.icon;
        const isActive = idx === currentLayerIndex;
        const isDone = idx < currentLayerIndex;
        const isPending = idx > currentLayerIndex;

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

                  {/* Header being added */}
                  <AnimatePresence>
                    {(isActive || isDone) && layer.headerAdded && (
                      <motion.div
                        className={`mt-1.5 flex items-center gap-1.5 px-1.5 py-1 rounded ${colors.headerBg} border ${colors.border}`}
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginTop: 6 }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        <Plus size={9} className={colors.text} />
                        <span className={`text-[9.5px] font-bold ${colors.text}`}>
                          {layer.action}
                        </span>
                        <span className="text-[8.5px] text-white/30 ml-auto">
                          → {layer.dataUnit}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Show specific header fields when active */}
                  <AnimatePresence>
                    {isActive && idx === 1 && packet.tcpHeader && (
                      <motion.div
                        className="mt-1.5 grid grid-cols-2 gap-0.5 text-[8.5px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <span className="text-white/30">Src: <span className="text-white font-mono">{packet.tcpHeader.srcPort}</span></span>
                        <span className="text-white/30">Dst: <span className="text-white font-mono">{packet.tcpHeader.dstPort}</span></span>
                        <span className="text-white/30">Seq: <span className="text-white font-mono">{packet.tcpHeader.seq}</span></span>
                        <span className="text-white/30">Flags: <span className="text-white font-mono">{packet.tcpHeader.flags}</span></span>
                      </motion.div>
                    )}
                    {isActive && idx === 2 && packet.ipHeader && (
                      <motion.div
                        className="mt-1.5 grid grid-cols-2 gap-0.5 text-[8.5px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <span className="text-white/30">Src: <span className="text-white font-mono">{packet.ipHeader.srcIP}</span></span>
                        <span className="text-white/30">Dst: <span className="text-white font-mono">{packet.ipHeader.dstIP}</span></span>
                        <span className="text-white/30">TTL: <span className="text-white font-mono">{packet.ipHeader.ttl}</span></span>
                        <span className="text-white/30">Proto: <span className="text-white font-mono">{packet.ipHeader.protocol}</span></span>
                      </motion.div>
                    )}
                    {isActive && idx === 3 && packet.macHeader && (
                      <motion.div
                        className="mt-1.5 grid grid-cols-1 gap-0.5 text-[8.5px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <span className="text-white/30">Src MAC: <span className="text-white font-mono">{packet.macHeader.srcMAC}</span></span>
                        <span className="text-white/30">Dst MAC: <span className="text-white font-mono">{packet.macHeader.dstMAC}</span></span>
                        <span className="text-white/30">Ether: <span className="text-white font-mono">{packet.macHeader.etherType}</span></span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Arrow between layers */}
            {idx < 4 && (
              <div className="flex justify-center py-0.5">
                <ArrowDown size={11} className={`${
                  idx < currentLayerIndex ? 'text-white/30' : 'text-white/5'
                }`} />
              </div>
            )}
          </div>
        );
      })}

      {/* Data Visualization */}
      <motion.div
        className="mt-2 glass-card p-2.5"
        animate={{ opacity: currentLayerIndex >= 0 ? 1 : 0.3 }}
      >
        <div className="text-[9px] text-white/30 font-bold uppercase tracking-wider mb-1.5">Visual Structure</div>
        <div className="flex flex-col gap-0.5">
          {/* Build up the encapsulated data visually */}
          <AnimatePresence>
            {currentLayerIndex >= 3 && (
              <motion.div
                className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[8.5px] text-neutral-400 text-center font-mono"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
              >
                MAC Header
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {currentLayerIndex >= 2 && (
              <motion.div
                className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 text-[8.5px] text-neutral-300 text-center font-mono mx-1"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
              >
                IP Header
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {currentLayerIndex >= 1 && (
              <motion.div
                className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/15 text-[8.5px] text-neutral-200 text-center font-mono mx-2"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
              >
                TCP Header
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            className="px-1.5 py-1 rounded bg-white/10 border border-white/20 text-[9px] text-white text-center font-mono mx-3"
          >
            {packet.data}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
