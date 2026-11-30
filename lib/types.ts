import type { Quote } from "@/lib/pricing/engine";

export type OrderStatus = "pending_payment" | "scheduled" | "picking_up" | "stored" | "returning" | "completed" | "cancelled";
export type BoxStatus = "awaiting_pickup" | "picked_up" | "stored" | "out_for_delivery" | "returned";
export type DeliveryKind = "pickup" | "return" | "partial_return";
export type DeliveryStatus = "scheduled" | "en_route" | "arrived" | "done" | "cancelled";

export interface Order {
  id: string;
  code: string;
  customer_id: string;
  segment: "student" | "renovation";
  plan_code: string;
  quantity: number;
  box_count: number;
  duration_unit: "week" | "month";
  duration_qty: number;
  packing: "full" | "self";
  transport: "pooled" | "express";
  floors: number;
  contact_name: string;
  contact_phone: string;
  address: string;
  district: string;
  note: string | null;
  pickup_date: string;
  pickup_slot: string;
  start_date: string | null;
  end_date: string | null;
  status: OrderStatus;
  quote: Quote;
  total: number;
  due_now: number;
  due_later: number;
  storage_per_period: number;
  refundable_deposit: number;
  zone_id: string | null;
  created_at: string;
}

export interface Box {
  id: string;
  code: string;
  order_id: string;
  customer_id: string;
  kind: "box" | "furniture";
  size: string;
  label: string | null;
  items: string[];
  fragile: boolean;
  seal_no: string | null;
  status: BoxStatus;
  zone_id: string | null;
  shelf: string | null;
  insured_value: number;
  stored_at: string | null;
  created_at: string;
}

export interface BoxPhoto {
  id: string;
  box_id: string;
  stage: "packing" | "shelf" | "delivery";
  storage_path: string;
  created_at: string;
}

export interface Delivery {
  id: string;
  code: string;
  order_id: string;
  customer_id: string;
  kind: DeliveryKind;
  box_ids: string[];
  mode: "pooled" | "express" | "standard";
  scheduled_date: string;
  slot: string;
  address: string;
  district: string;
  fee: number;
  status: DeliveryStatus;
  driver_id: string | null;
  started_at: string | null;
  arrived_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle_plate: string;
  vehicle_type: string;
}

export interface Payment {
  id: string;
  order_id: string;
  kind: "upfront" | "deposit" | "storage" | "extension" | "partial_return" | "final";
  label: string;
  amount: number;
  status: "pending" | "paid";
  method: string | null;
  due_date: string | null;
  paid_at: string | null;
  invoice_requested: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string | null;
  link: string | null;
  image_path: string | null;
  read_at: string | null;
  created_at: string;
}

export interface Zone {
  id: string;
  code: string;
  name: string;
  has_ac: boolean;
  description: string | null;
}

export interface EnvReading {
  zone_id: string;
  temperature: number;
  humidity: number;
  recorded_at: string;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Chờ thanh toán",
  scheduled: "Đã lên lịch lấy",
  picking_up: "Đang lấy đồ",
  stored: "Đang lưu kho",
  returning: "Đang giao trả",
  completed: "Hoàn tất",
  cancelled: "Đã huỷ",
};

export const BOX_STATUS_LABEL: Record<BoxStatus, string> = {
  awaiting_pickup: "Chờ lấy",
  picked_up: "Đã lấy",
  stored: "Đã nhập kho",
  out_for_delivery: "Đang giao",
  returned: "Đã trả",
};

export const DELIVERY_KIND_LABEL: Record<DeliveryKind, string> = {
  pickup: "Lấy đồ",
  return: "Giao trả toàn bộ",
  partial_return: "Rút đồ lẻ",
};

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, string> = {
  scheduled: "Đã nhận lịch",
  en_route: "Đang đến",
  arrived: "Đã đến",
  done: "Hoàn tất",
  cancelled: "Đã huỷ",
};
