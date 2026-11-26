/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SHIPVEX_SUPABASE_URL?: string;
  readonly VITE_SHIPVEX_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
