const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchSimulations() {
  try {
    const res = await fetch(`${API_BASE}/simulations`);
    if (!res.ok) throw new Error('Failed to fetch');
    return await res.json();
  } catch (err) {
    console.error('API: fetchSimulations error:', err);
    return [];
  }
}

export async function saveSimulation(data) {
  try {
    const res = await fetch(`${API_BASE}/simulations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to save');
    return await res.json();
  } catch (err) {
    console.error('API: saveSimulation error:', err);
    return null;
  }
}

export async function deleteSimulation(id) {
  try {
    const res = await fetch(`${API_BASE}/simulations/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete');
    return await res.json();
  } catch (err) {
    console.error('API: deleteSimulation error:', err);
    return null;
  }
}

export async function clearHistory() {
  try {
    const res = await fetch(`${API_BASE}/simulations`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to clear');
    return await res.json();
  } catch (err) {
    console.error('API: clearHistory error:', err);
    return null;
  }
}
