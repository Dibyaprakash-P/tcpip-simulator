import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Server, Laptop, Wifi } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';

const iconMap = {
  'PC': Monitor,
  'Server': Server,
  'Laptop': Laptop,
  'Device': Wifi,
};

function getIcon(name) {
  for (const [key, Icon] of Object.entries(iconMap)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return Icon;
  }
  return Monitor;
}

export default function DeviceNode({ device, isSender, isReceiver, checkResult, isTransmitting, zoom = 1 }) {
  const Icon = getIcon(device.name);
  const { dispatch } = useNetwork();
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, devX: 0, devY: 0 });

  const borderColor = isSender
    ? 'var(--accent)'
    : isReceiver
    ? 'var(--success)'
    : checkResult === 'mismatch'
    ? 'var(--danger)'
    : checkResult === 'match'
    ? 'var(--success)'
    : 'var(--border)';

  const bgColor = isSender
    ? 'var(--accent-dim)'
    : isReceiver
    ? 'var(--success-dim)'
    : 'var(--bg-raised)';

  const iconColor = isSender
    ? 'var(--accent)'
    : isReceiver
    ? 'var(--success)'
    : checkResult === 'mismatch'
    ? 'var(--danger)'
    : 'var(--text-3)';

  const handlePointerDown = useCallback((e) => {
    if (e.button !== 0 || e.altKey) return; // only left-click, skip alt (pan)
    e.stopPropagation();
    isDragging.current = true;
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      devX: device.x,
      devY: device.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, [device.x, device.y]);

  const handlePointerMove = useCallback((e) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;
    dispatch({
      type: 'MOVE_DEVICE',
      payload: {
        id: device.id,
        x: Math.round(dragStart.current.devX + dx),
        y: Math.round(dragStart.current.devY + dy),
      },
    });
  }, [dispatch, device.id, zoom]);

  const handlePointerUp = useCallback((e) => {
    if (isDragging.current) {
      e.stopPropagation();
      isDragging.current = false;
    }
  }, []);

  return (
    <motion.div
      className="absolute rounded-xl p-3 select-none"
      style={{
        left: device.x,
        top: device.y,
        width: 120,
        background: bgColor,
        border: `1px solid ${borderColor}`,
        cursor: 'grab',
        zIndex: isDragging.current ? 50 : 1,
        touchAction: 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        x: checkResult === 'mismatch' ? [0, -4, 4, -4, 4, 0] : 0,
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
        x: checkResult === 'mismatch' ? { duration: 0.5, ease: 'easeInOut' } : {},
      }}
    >
      {/* Role Badge */}
      {(isSender || isReceiver) && (
        <div
          className="absolute -top-2 -right-2 text-[9px] font-bold px-1.5 py-0.5 rounded-md"
          style={{
            background: isSender ? 'var(--accent)' : 'var(--success)',
            color: '#fff',
          }}
        >
          {isSender ? 'TX' : 'RX'}
        </div>
      )}

      {/* Check Result Badge */}
      {checkResult && (
        <motion.div
          className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold px-2 py-0.5 rounded-md"
          style={{
            background: checkResult === 'match' ? 'var(--success)' : 'var(--danger)',
            color: '#fff',
          }}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {checkResult === 'match' ? 'MAC ✓' : 'MAC ✗'}
        </motion.div>
      )}

      <div className="flex flex-col items-center gap-1.5 pointer-events-none">
        <Icon size={20} style={{ color: iconColor }} />
        <span className="text-[11px] font-semibold truncate w-full text-center" style={{ color: 'var(--text-1)' }}>
          {device.name}
        </span>
        <span className="text-[9px] font-mono" style={{ color: 'var(--text-3)' }}>{device.ip}</span>
        <span className="text-[8px] font-mono truncate w-full text-center" style={{ color: 'var(--text-3)', opacity: 0.6 }}>
          {device.mac}
        </span>
      </div>

      {/* Active pulse ring for sender during transmission */}
      {isSender && isTransmitting && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{ border: '1px solid var(--accent)' }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}
