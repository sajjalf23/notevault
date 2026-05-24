const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  getNotes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/notes${qs ? "?" + qs : ""}`);
  },
  getNote: (id) => request(`/notes/${id}`),
  createNote: (body) => request("/notes", { method: "POST", body: JSON.stringify(body) }),
  updateNote: (id, body) => request(`/notes/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteNote: (id) => request(`/notes/${id}`, { method: "DELETE" }),
  getTags: () => request("/tags"),
};
