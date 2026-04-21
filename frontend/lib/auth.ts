export function saveToken(token: string) {
  localStorage.setItem('token', token);
}

export function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('token') : null;
}

export function logout() {
  localStorage.removeItem('token');
}
