/* ============================================================
   Configuración de la base de datos (Supabase)

   Mientras estos dos campos estén vacíos, el sitio y el panel
   siguen funcionando como hasta ahora, con el archivo datos.json.
   En cuanto los llenes, el panel guarda en vivo y la página lee
   de la base de datos.

   Dónde salen los dos datos:
     Supabase → tu proyecto → Settings → API
       · "Project URL"        →  supabaseUrl
       · "anon public" (Key)  →  supabaseKey

   ¿Es seguro dejar la clave aquí? Sí. La clave "anon" está hecha
   para ir en el navegador; es pública a propósito. Lo que protege
   los datos son las políticas de seguridad del archivo supabase.sql,
   que las aplica el servidor: sin iniciar sesión no se puede
   escribir nada ni ver los pedidos.
   ============================================================ */

window.MADRESOTA_CONFIG = {
  supabaseUrl: "",
  supabaseKey: "",

  // El usuario del panel se convierte en un correo para poder usar
  // el login de Supabase. "YazminAmoAlexis" será
  // "yazminamoalexis@tartaslamadresota.mx" por dentro.
  dominioUsuario: "tartaslamadresota.mx"
};
