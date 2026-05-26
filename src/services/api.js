const API_BASE_URL = "http://localhost:8000/api";

export function getToken() {
  return localStorage.getItem("token");
}


export function saveAuth(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}


async function apiRequest(path, options = {}) {
  const token = getToken();

  const headers = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}), 
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw {
      status: response.status,
      message: data.message || "Something went wrong.",
    };
  }

  return data;
}


export const authApi = {
  login(payload) {
    return apiRequest("/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  register(payload) {
    return apiRequest("/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
};

export const studentApi = {

  list(params = {}) {
    const urlParams = new URLSearchParams(params).toString();
    return apiRequest(`/students?${urlParams}`);
  },

  create(payload) {
    return apiRequest("/students", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(id, payload) {
    return apiRequest(`/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  delete(id) {
    return apiRequest(`/students/${id}`, {
      method: "DELETE",
    });
  },

  getGenders() {
    return apiRequest("/genders");
  },
};