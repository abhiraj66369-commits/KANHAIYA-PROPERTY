import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const SUPABASE_STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "kanhaiya-documents";

export const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        // We only use this client for Storage, but createClient() always
        // initializes an internal Realtime client too, which needs a
        // WebSocket constructor. Node 20 has no native WebSocket (that
        // lands in Node 22), so we hand it the `ws` package explicitly —
        // otherwise this throws at import time even though we never call
        // any realtime API.
        realtime: { transport: WebSocket as unknown as never },
      })
    : null;
