const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Generate & persist a unique browser ID so each user's history is isolated
function getUserId() {
  let id = localStorage.getItem('tcpip_user_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('tcpip_user_id', id);
  }
  return id;
}

export async function fetchSimulations() {
  try {
    const res = await fetch(`${API_BASE}/simulations?userId=${getUserId()}`);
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
      body: JSON.stringify({ ...data, userId: getUserId() }),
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
    const res = await fetch(`${API_BASE}/simulations?userId=${getUserId()}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to clear');
    return await res.json();
  } catch (err) {
    console.error('API: clearHistory error:', err);
    return null;
  }
}
