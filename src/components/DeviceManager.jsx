import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNetwork, MAX_DEVICES } from '../context/NetworkContext';
import { ChevronDown, ChevronRight, Plus, Pencil, Trash2 } from 'lucide-react';

const generateMAC = () => {
  const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
  return `${hex()}:${hex()}:${hex()}:${hex()}:${hex()}:${hex()}`;
};
const generateIP = (idx) => `192.168.1.${10 + idx}`;

export default function DeviceManager() {
  const { state, dispatch } = useNetwork();
  const { devices, phase } = state;
  const disabled = phase !== 'idle' && phase !== 'complete';
  const atLimit = devices.length >= MAX_DEVICES;

  const [isOpen, setIsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', ip: '', mac: '' });

  const openAdd = () => {
    setForm({
      name: `Device-${devices.length + 1}`,
      ip: generateIP(devices.length),
      mac: generateMAC(),
    });
    setEditId(null);
    setIsOpen(true);
  };

  const openEdit = (dev) => {
    setForm({ name: dev.name, ip: dev.ip, mac: dev.mac });
    setEditId(dev.id);
    setIsOpen(true);
  };

  const save = () => {
    if (!form.name || !form.ip || !form.mac) return;
    if (editId) {
      dispatch({ type: 'EDIT_DEVICE', payload: { id: editId, updates: form } });
    } else {
      dispatch({ type: 'ADD_DEVICE', payload: form });
    }
    setIsOpen(false);
  };

  const remove = (id) => {
    dispatch({ type: 'REMOVE_DEVICE', payload: id });
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Header — clickable to collapse */}
      <div
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-1.5">
          {collapsed
            ? <ChevronRight size={12} style={{ color: 'var(--text-3)' }} />
            : <ChevronDown size={12} style={{ color: 'var(--text-3)' }} />
          }
          <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
            Devices
          </span>
          <span className="text-[9px] font-mono" style={{ color: atLimit ? 'var(--danger)' : 'var(--text-3)' }}>
            {devices.length}/{MAX_DEVICES}
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); openAdd(); }}
          disabled={disabled || atLimit}
          className="btn !text-[9px] !px-2 !py-0.5"
          title={atLimit ? `Maximum ${MAX_DEVICES} devices` : 'Add device'}
        >
          <Plus size={10} /> Add
        </button>
      </div>

      {/* Device List */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1 max-h-[160px] overflow-y-auto pr-0.5">
              {devices.map(dev => (
                <div
                  key={dev.id}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 transition-colors group"
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm">🖥️</span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold truncate" style={{ color: 'var(--text-1)' }}>
                        {dev.name}
                      </div>
                      <div className="text-[8.5px] font-mono mt-0.5 truncate" style={{ color: 'var(--text-3)' }}>
                        {dev.ip} | {dev.mac.slice(0, 11)}…
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(dev)}
                      disabled={disabled}
                      className="p-1 rounded transition-colors hover:bg-[var(--bg-elevated)]"
                      style={{ color: 'var(--text-3)' }}
                      title="Edit"
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      onClick={() => remove(dev.id)}
                      disabled={disabled || devices.length <= 2}
                      className="p-1 rounded transition-colors hover:bg-[var(--danger-dim)] disabled:opacity-30"
                      style={{ color: 'var(--danger)' }}
                      title="Delete"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal */}
      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center"
              style={{ background: 'rgba(15, 14, 13, 0.8)', backdropFilter: 'blur(4px)' }}
              onClick={() => setIsOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="card px-6 py-5 w-[360px]"
                style={{ boxShadow: '0 16px 48px rgba(0,0,0,0.5)' }}
              >
                <h4
                  className="text-xs font-semibold mb-4 uppercase tracking-wider"
                  style={{ color: 'var(--text-1)' }}
                >
                  {editId ? 'Edit Device' : 'Add New Device'}
                </h4>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="section-label">Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="section-label">IP Address</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={form.ip}
                        onChange={(e) => setForm({ ...form, ip: e.target.value })}
                        className="flex-1 font-mono min-w-0"
                      />
                      <button
                        onClick={() => setForm({ ...form, ip: generateIP(Math.floor(Math.random() * 240)) })}
                        className="btn !text-[10px] !px-2"
                      >
                        🔄
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="section-label">MAC Address</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={form.mac}
                        onChange={(e) => setForm({ ...form, mac: e.target.value })}
                        className="flex-1 font-mono min-w-0"
                      />
                      <button
                        onClick={() => setForm({ ...form, mac: generateMAC() })}
                        className="btn !text-[10px] !px-2"
                      >
                        🔄
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-5">
                  <button onClick={save} className="btn btn-primary flex-1 !py-2 font-semibold">
                    {editId ? 'Save' : 'Add Device'}
                  </button>
                  <button onClick={() => setIsOpen(false)} className="btn btn-danger flex-1 !py-2 font-semibold">
                    Cancel
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
