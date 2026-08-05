import api from './api';

/**
 * Envia credenciales al backend y devuelve { token, user } si son
 * correctas. Lanza el error normalizado ({ message, statusCode })
 * en caso contrario, para que la pagina de login muestre el mensaje.
 */
export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

/**
 * Consulta el perfil del usuario autenticado usando el token
 * almacenado (agregado automaticamente por el interceptor de api.js).
 */
export async function fetchProfile() {
  const { data } = await api.get('/auth/profile');
  return data;
}

/**
 * Notifica al backend el cierre de sesion. El backend no mantiene
 * estado de sesion (JWT sin estado), por lo que esta llamada es
 * informativa; la invalidacion real ocurre al eliminar el token en
 * el cliente (ver AuthContext.logout).
 */
export async function logout() {
  const { data } = await api.post('/auth/logout');
  return data;
}
