import type { Catalog } from "@limbus/core/types";

export async function loadDataset(): Promise<Catalog> {
  const response = await fetch(`${import.meta.env.BASE_URL}dataset.json?format=3`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
