import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
// Garante URL base limpa do Supabase (removendo qualquer /rest/v1/... acidental)
const supabaseUrl = rawUrl.replace(/\/rest(\/.*)?$/, "").replace(/\/+$/, "");
const supabaseKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

export const supabase = createClient(supabaseUrl, supabaseKey);
