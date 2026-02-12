export async function apiFetch(path, { token, ...options } = {}) {
    const res = await fetch(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "Content-Type": "application/json",
      },
    });
  
    // Try parse JSON; fallback to text
    const text = await res.text();
    const data = (() => { try { return JSON.parse(text); } catch { return text; } })();
  
    if (!res.ok) {
      const message = typeof data === "string" ? data : (data?.error || "Request failed");
      throw new Error(message);
    }
  
    return data;
  }
  