import type { SupabaseClient } from "@supabase/supabase-js";

export const DATA_UNAVAILABLE = "Lovable Cloud is not connected. Saving and live data are unavailable.";

// This adapter makes the copied UI inspectable, but cannot read or save records.
// Replace it with the generated Cloud client once Cloud is enabled.
class UnavailableQuery {
  select(..._args: unknown[]) { return this; }
  order(..._args: unknown[]) { return this; }
  limit(..._args: unknown[]) { return this; }
  eq(..._args: unknown[]) { return this; }
  insert(..._args: unknown[]) { return this; }
  update(..._args: unknown[]) { return this; }
  upsert(..._args: unknown[]) { return this; }
  delete(..._args: unknown[]) { return this; }
  single() { return this; }
  maybeSingle() { return this; }
  then<TResult1 = { data: null; error: { message: string }; count: null }, TResult2 = never>(
    onfulfilled?: ((value: { data: null; error: { message: string }; count: null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return Promise.resolve({ data: null, error: { message: DATA_UNAVAILABLE }, count: null }).then(onfulfilled, onrejected);
  }
}

class UnavailableChannel {
  on(..._args: unknown[]) { return this; }
  subscribe() { return this; }
}

export const supabase = {
  from: (_table: string) => new UnavailableQuery(),
  channel: (_name: string) => new UnavailableChannel(),
  removeChannel: async () => "ok",
} as unknown as SupabaseClient;