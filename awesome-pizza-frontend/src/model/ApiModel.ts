export interface ApiError {
  status: number;
  message: string;
  code: string;
  dateTime: string;
  detailErrorList?: DetailError[];
}

export interface DetailError {
  field: string;
  message: string;
}

export interface OrderItemRequest {
  pizzaName: string;
  quantity: number;
  notes?: string;
}

export interface OrderRequest {
  customerName: string;
  items: OrderItemRequest[];
}

export interface CreateOrderResponse {
  orderCode: string;
  customerName: string;
}

export interface OrderTrackingItem {
  id: number;
  pizzaName: string;
  quantity: number;
  notes: string | null;
}

export interface OrderTrackingResponse {
  orderCode: string;
  customerName: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  items: OrderTrackingItem[];
  createdAt: string;
}

export interface KitchenOrder {
  id: number;
  orderCode: string;
  customerName: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  items: OrderTrackingItem[];
  createdAt: string;
}
