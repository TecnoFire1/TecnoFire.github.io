// Configuración de Supabase (GRATIS)
// 1. Ve a https://supabase.com
// 2. Crea un proyecto nuevo
// 3. Copia estos datos:

const SUPABASE_URL = "https://tU-proyecto.supabase.co";
const SUPABASE_KEY = "tu-clave-publica-anon";

// Inicializar cliente
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);