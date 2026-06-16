import { useNetwork } from '../context/NetworkContext';
import { Play, Pause, SkipForward, RotateCcw, Footprints, History } from 'lucide-react';

export default function ControlPanel({ onToggleHistory, historyOpen }) {
  const { state, dispatch } = useNetwork();

  const handleStart = () => {
    if (state.phase === 'idle' || state.phase === 'complete') {
      dispatch({ type: 'RESET' });
      setTimeout(() => dispatch({ type: 'START_SIMULATION' }), 100);
    }
  };

  const handlePlayPause = () => {
    if (state.phase === 'idle') {
      handleStart();
    } else {
      dispatch({ type: 'TOGGLE_PLAY' });
    }
  };

  const handleStep = () => {
    if (state.phase === 'idle' || state.phase === 'complete') {
      dispatch({ type: 'RESET' });
      dispatch({ type: 'TOGGLE_STEP_MODE' });
      setTimeout(() => {
        dispatch({ type: 'START_SIMULATION' });
        dispatch({ type: 'REQUEST_STEP' });
      }, 100);
    } else {
      if (!state.stepMode) dispatch({ type: 'TOGGLE_STEP_MODE' });
      dispatch({ type: 'REQUEST_STEP' });
    }
  };

  const handleReset = () => {
    dispatch({ type: 'RESET' });
  };

  const phaseLabel = {
    idle: 'IDLE',
    encapsulating: 'ENCAP',
    transmitting: 'TRANSMIT',
    checking: 'CHECKING',
    deencapsulating: 'DE-ENCAP',
    complete: 'DONE',
  };

  const phaseColor = {
    idle: 'var(--text-3)',
    encapsulating: 'var(--accent)',
    transmitting: 'var(--muted-accent)',
    checking: 'var(--muted-accent)',
    deencapsulating: 'var(--accent)',
    complete: 'var(--success)',
  };

  return (
    <div
      className="w-full"
      style={{
        background: 'var(--bg-raised)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="flex items-center justify-between px-4 py-2 gap-4">
        {/* Brand + History Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center text-[13px]"
            style={{ background: 'var(--accent)', color: '#fff' }}
          >
            ⟶
          </div>
          <div>
            <h1 className="text-xs font-bold tracking-wide" style={{ color: 'var(--text-1)' }}>
              TCP/IP Simulator
            </h1>
            <p className="text-[8px] uppercase tracking-widest leading-none" style={{ color: 'var(--text-3)' }}>
              Network Flow Visualizer
            </p>
          </div>
          <button
            onClick={onToggleHistory}
            className="btn !px-2 !py-1.5 ml-2"
            style={{
              background: historyOpen ? 'var(--accent-dim)' : undefined,
              borderColor: historyOpen ? 'var(--accent)' : undefined,
              color: historyOpen ? 'var(--accent)' : undefined,
            }}
            title="Toggle History"
          >
            <History size={12} />
            <span className="text-[10px]">History</span>
          </button>
        </div>

        {/* Data Input */}
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Data:</span>
          <input
            type="text"
            value={state.packet.data}
            onChange={(e) => dispatch({ type: 'SET_DATA', payload: e.target.value })}
            disabled={state.phase !== 'idle' && state.phase !== 'complete'}
            className="w-32 !text-[11px] font-mono"
            placeholder="Enter message..."
          />
        </div>

        {/* Sender / Receiver */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>From:</span>
            <select
              value={state.senderId || ''}
              onChange={(e) => dispatch({ type: 'SET_SENDER', payload: e.target.value })}
              disabled={state.phase !== 'idle' && state.phase !== 'complete'}
              className="!text-[11px]"
            >
              {state.devices.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <span className="text-[10px]" style={{ color: 'var(--text-3)' }}>→</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>To:</span>
            <select
              value={state.receiverId || ''}
              onChange={(e) => dispatch({ type: 'SET_RECEIVER', payload: e.target.value })}
              disabled={state.phase !== 'idle' && state.phase !== 'complete'}
              className="!text-[11px]"
            >
              {state.devices.filter(d => d.id !== state.senderId).map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={handlePlayPause}
            className="btn btn-primary !px-2.5 !py-1.5"
            title={state.isPlaying ? 'Pause' : 'Play'}
          >
            {state.isPlaying ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            onClick={handleStep}
            className="btn !px-2 !py-1.5"
            title="Step Forward"
          >
            <SkipForward size={13} />
          </button>
          <button
            onClick={handleReset}
            className="btn !px-2 !py-1.5"
            title="Reset"
          >
            <RotateCcw size={13} />
          </button>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_STEP_MODE' })}
            className="btn !px-2 !py-1.5"
            style={{
              background: state.stepMode ? 'var(--accent-dim)' : undefined,
              borderColor: state.stepMode ? 'var(--accent)' : undefined,
              color: state.stepMode ? 'var(--accent)' : undefined,
            }}
            title="Toggle Step Mode"
          >
            <Footprints size={11} />
            <span className="text-[10px]">Step</span>
          </button>
        </div>

        {/* Speed */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Speed:</span>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.5"
            value={state.speed}
            onChange={(e) => dispatch({ type: 'SET_SPEED', payload: parseFloat(e.target.value) })}
            className="w-14"
          />
          <span className="text-[10px] font-mono" style={{ color: 'var(--text-3)' }}>{state.speed}x</span>
        </div>

        {/* Phase Badge */}
        <div
          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
          style={{
            color: phaseColor[state.phase],
            background: state.phase === 'complete' ? 'var(--success-dim)' :
                         state.phase === 'idle' ? 'transparent' : 'var(--accent-dim)',
            border: state.phase === 'idle' ? 'none' :
                    `1px solid ${state.phase === 'complete' ? 'rgba(125,140,110,0.2)' : 'rgba(196,99,79,0.2)'}`,
          }}
        >
          {phaseLabel[state.phase]}
        </div>
      </div>
    </div>
  );
}
