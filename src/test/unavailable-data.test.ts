import { describe, expect, it, vi } from "vitest";
import { DATA_UNAVAILABLE, supabase } from "@/lib/unavailable-data";

describe("Disconnected copy", () => {
  it("rejects writes without reaching a remote service or fabricating saved records", async () => {
    const network = vi.spyOn(globalThis, "fetch");
    try {
      const result = await supabase.from("app_users").insert({ first_name: "Test" }).select().single();
      expect(result.data).toBeNull();
      expect(result.error?.message).toBe(DATA_UNAVAILABLE);
      expect(network).not.toHaveBeenCalled();
    } finally {
      network.mockRestore();
    }
  });
});