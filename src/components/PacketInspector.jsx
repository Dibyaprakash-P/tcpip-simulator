import { useNetwork } from '../context/NetworkContext';
import { motion, AnimatePresence } from 'framer-motion';

const layerInfo = {
  0: { name: 'Application', color: 'var(--layer-1)' },
  1: { name: 'Transport',   color: 'var(--layer-2)' },
  2: { name: 'Network',     color: 'var(--layer-3)' },
  3: { name: 'Data Link',   color: 'var(--layer-4)' },
  4: { name: 'Physical',    color: 'var(--layer-5)' },
};

export default function PacketInspector() {
  const { state } = useNetwork();
  const { phase, currentLayerIndex, direction, packet } = state;

  const isActive = phase === 'encapsulating' || phase === 'deencapsulating';

  const activeLayers = [];
  if (isActive || phase === 'transmitting' || phase === 'checking' || phase === 'complete') {
    const maxLayer = direction === 'down' ? currentLayerIndex : 4;

    for (let i = 0; i <= 4; i++) {
      let content = '';
      let visible = false;

      if (direction === 'down') {
        visible = i <= currentLayerIndex;
      } else if (phase === 'transmitting' || phase === 'checking') {
        visible = true;
      } else if (phase === 'complete') {
        visible = false;
        if (i === 0) visible = true;
      } else {
        visible = i <= currentLayerIndex || i === 0;
        if (i > 0 && i > currentLayerIndex) visible = false;
        if (i > 0 && i <= currentLayerIndex) visible = true;
        if (i === 0) visible = true;
      }

      if (phase === 'transmitting' || phase === 'checking') visible = true;

      switch (i) {
        case 0: content = packet.data || 'Hello, World!'; break;
        case 1: content = packet.tcpHeader ? `Src: ${packet.tcpHeader.srcPort} → Dst: ${packet.tcpHeader.dstPort} | Seq: ${packet.tcpHeader.seq} | ${packet.tcpHeader.flags}` : 'TCP Header'; break;
        case 2: content = packet.ipHeader ? `${packet.ipHeader.srcIP} → ${packet.ipHeader.dstIP} | TTL: ${packet.ipHeader.ttl}` : 'IP Header'; break;
        case 3: content = packet.macHeader ? `${packet.macHeader.srcMAC?.slice(0,8)}… → ${packet.macHeader.dstMAC?.slice(0,8)}… | ${packet.macHeader.etherType}` : 'MAC Header'; break;
        case 4: content = packet.asBits ? '01101000 01100101 01101100 01101100 …' : 'Bit Stream'; break;
      }

      if (visible) {
        activeLayers.push({ index: i, ...layerInfo[i], content });
      }
    }
  }

  const title = phase === 'deencapsulating'
    ? 'Unwrapping Packet'
    : phase === 'complete'
    ? 'Final Data'
    : 'Packet Structure';

  return (
    <div className="card px-3 py-2.5 h-full flex flex-col gap-2">
      <div className="panel-heading !mb-0 !pb-2">
        {title}
      </div>

      <div className="relative flex-1 flex flex-col gap-1">
        <AnimatePresence mode="popLayout">
          {activeLayers.length > 0 ? (
            [...activeLayers].reverse().map((layer, idx) => (
              <motion.div
                key={layer.name}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 10, height: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="rounded overflow-hidden"
                style={{
                  background: `color-mix(in srgb, ${layer.color} 8%, transparent)`,
                  borderLeft: `2px solid ${layer.color}`,
                  paddingLeft: `${10 + (activeLayers.length - 1 - idx) * 4}px`,
                }}
              >
                <div className="flex items-center justify-between py-1.5 pr-2">
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: layer.color }}
                  >
                    {layer.name}
                  </span>
                </div>
                <div
                  className="text-[9.5px] font-mono pb-1.5 pr-2 break-all leading-tight"
                  style={{ color: 'var(--text-3)' }}
                >
                  {layer.content}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-6 text-[11px]" style={{ color: 'var(--text-3)' }}>
              <span className="text-xl block mb-2 opacity-35">⟶</span>
              No packet data yet
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
