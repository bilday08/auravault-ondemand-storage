import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Box, BoxPhoto, Delivery, Driver, EnvReading, Order, Payment, Zone } from "@/lib/types";

/** Các truy vấn đọc dùng client theo session (RLS bảo vệ). */

export async function getOrderByCode(db: SupabaseClient, code: string) {
  const { data } = await db.from("orders").select("*").eq("code", code).maybeSingle<Order>();
  return data;
}

export async function getActiveOrders(db: SupabaseClient, userId: string) {
  const { data } = await db
    .from("orders")
    .select("*")
    .eq("customer_id", userId)
    .not("status", "in", "(completed,cancelled)")
    .order("created_at", { ascending: false })
    .returns<Order[]>();
  return data ?? [];
}

export async function getBoxes(db: SupabaseClient, orderIds: string[]) {
  if (!orderIds.length) return [];
  const { data } = await db.from("boxes").select("*").in("order_id", orderIds).order("code").returns<Box[]>();
  return data ?? [];
}

export async function getPhotos(db: SupabaseClient, boxIds: string[]) {
  if (!boxIds.length) return [];
  const { data } = await db.from("box_photos").select("*").in("box_id", boxIds).order("created_at").returns<BoxPhoto[]>();
  return data ?? [];
}

export async function getDeliveries(db: SupabaseClient, orderId: string) {
  const { data } = await db.from("deliveries").select("*").eq("order_id", orderId).order("created_at").returns<Delivery[]>();
  return data ?? [];
}

export async function getPayments(db: SupabaseClient, orderIds: string[]) {
  if (!orderIds.length) return [];
  const { data } = await db.from("payments").select("*").in("order_id", orderIds).order("created_at").returns<Payment[]>();
  return data ?? [];
}

export async function getDrivers(db: SupabaseClient) {
  const { data } = await db.from("drivers").select("*").order("name").returns<Driver[]>();
  return data ?? [];
}

export async function getZones(db: SupabaseClient) {
  const { data } = await db.from("warehouse_zones").select("*").order("code").returns<Zone[]>();
  return data ?? [];
}

/** Số đo 7 ngày gần nhất của một khu. */
export async function getReadings(db: SupabaseClient, zoneId: string) {
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const { data } = await db
    .from("env_readings")
    .select("zone_id, temperature, humidity, recorded_at")
    .eq("zone_id", zoneId)
    .gte("recorded_at", since)
    .order("recorded_at")
    .returns<EnvReading[]>();
  return data ?? [];
}
