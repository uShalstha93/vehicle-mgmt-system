import { apiRequest } from "./queryClient";

export const vehicleApi = {
  getAll: () => fetch("/api/vehicles").then(res => res.json()),
  getById: (id: string) => fetch(`/api/vehicles/${id}`).then(res => res.json()),
  create: (data: any) => apiRequest("POST", "/api/vehicles", data).then(res => res.json()),
  update: (id: string, data: any) => apiRequest("PUT", `/api/vehicles/${id}`, data).then(res => res.json()),
  delete: (id: string) => apiRequest("DELETE", `/api/vehicles/${id}`).then(res => res.json()),
};

export const transactionApi = {
  getAll: () => fetch("/api/transactions").then(res => res.json()),
  getByVehicle: (vehicleId: string) => fetch(`/api/transactions/${vehicleId}`).then(res => res.json()),
  create: (data: any) => apiRequest("POST", "/api/transactions", data).then(res => res.json()),
  getByDateRange: (startDate: string, endDate: string) => 
    fetch(`/api/transactions?startDate=${startDate}&endDate=${endDate}`).then(res => res.json()),
};

export const reportApi = {
  getVehicleProfit: (vehicleId: string) => fetch(`/api/reports/profit/${vehicleId}`).then(res => res.json()),
  getOverallProfit: () => fetch("/api/reports/overall").then(res => res.json()),
};

export const dashboardApi = {
  getStats: () => fetch("/api/dashboard/stats").then(res => res.json()),
};
