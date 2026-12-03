// Integração com o back-end. Sem VITE_API_URL nada é enviado (modo demonstração).
const BASE = import.meta.env.VITE_API_URL || "";

// Função de requisição genérica
const req = async (method, path, body = null) => {
  if (!BASE) return Promise.resolve(null);
  
  const headers = {
    "Content-Type": "application/json",
  };
  
  // Buscar token de autenticação
  const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    
    if (!response.ok) {
      // Se for erro 401 (Unauthorized), limpar tokens
      if (response.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userEmail');
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('userRole');
        sessionStorage.removeItem('userEmail');
        window.location.hash = '#login';
      }
      
      const error = await response.json().catch(() => ({ message: "Erro na requisição" }));
      throw new Error(error.message || `Erro ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const API = {
  // Autenticação
  login: (email, password) => 
    req("POST", "/api/public/auth/login", { email, password }),
  
  // Usuários
  getUsers: () => 
    req("GET", "/api/user"),
  
  createUser: (userData) => 
    req("POST", "/api/user", userData),
  
  updateUser: (id, userData) => 
    req("PUT", `/api/user/${id}`, userData),
  
  deleteUser: (id) => 
    req("DELETE", `/api/user/${id}`),
  
  // Clientes
  getClients: () => 
    req("GET", "/api/v1/clients"),
  
  createClient: (clientData) => 
    req("POST", "/api/v1/clients", clientData),
  
  updateClient: (id, clientData) => 
    req("PUT", `/api/v1/clients/${id}`, clientData),
  
  deleteClient: (id) => 
    req("DELETE", `/api/v1/clients/${id}`),
  
  // Locais
  getLocations: () => 
    req("GET", "/api/v1/locations"),
  
  createLocation: (locationData) => 
    req("POST", "/api/v1/locations", locationData),
  
  updateLocation: (id, locationData) => 
    req("PUT", `/api/v1/locations/${id}`, locationData),
  
  deleteLocation: (id) => 
    req("DELETE", `/api/v1/locations/${id}`),
  
  // Equipamentos
  getEquipments: () => 
    req("GET", "/api/v1/equipment"),
  
  createEquipment: (equipmentData) => 
    req("POST", "/api/v1/equipment", equipmentData),
  
  updateEquipment: (id, equipmentData) => 
    req("PUT", `/api/v1/equipment/${id}`, equipmentData),
  
  deleteEquipment: (id) => 
    req("DELETE", `/api/v1/equipment/${id}`),
  
  // Templates de Inspeção
  getInspectionTemplates: () => 
    req("GET", "/api/v1/inspection-templates"),
  
  getPublishedTemplates: () => 
    req("GET", "/api/v1/inspection-templates/published"),
  
  createInspectionTemplate: (templateData) => 
    req("POST", "/api/v1/inspection-templates", templateData),
  
  publishTemplate: (id) => 
    req("PUT", `/api/v1/inspection-templates/${id}/publish`),
  
  // Ordens de Inspeção
  getInspectionOrders: () => 
    req("GET", "/api/v1/inspection-orders"),
  
  getOrdersByAssignedTo: (userId) => 
    req("GET", `/api/v1/inspection-orders/assigned-to/${userId}`),
  
  createInspectionOrder: (orderData) => 
    req("POST", "/api/v1/inspection-orders", orderData),
  
  assignOrder: (orderId, assignedToId) => 
    req("POST", `/api/v1/inspection-orders/${orderId}/assign`, { assignedToId }),
  
  updateOrderStatus: (orderId, status) => 
    req("PATCH", `/api/v1/inspection-orders/${orderId}/status`, { status }),
  
  // Revisões
  getReviews: () => 
    req("GET", "/api/v1/reviews"),
  
  getReviewByOrder: (orderId) => 
    req("GET", `/api/v1/reviews/order/${orderId}`),
  
  createReview: (orderId, reviewData) => 
    req("POST", `/api/v1/reviews/order/${orderId}`, reviewData),
  
  updateReview: (reviewId, reviewData) => 
    req("PUT", `/api/v1/reviews/${reviewId}`, reviewData),
};