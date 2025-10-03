const FALLBACK_USERNAME = 'usuario@ejemplo.com';
const FALLBACK_PASSWORD_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function loadUsers() {
  const users = localStorage.getItem('walletUsers');
  return users ? JSON.parse(users) : [];
}

const loginForm = document.getElementById('login-form');
const errorEl = document.getElementById('login-error');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    errorEl.style.display = 'none';
    
    if (!username || !password) {
      showError('Por favor, completa todos los campos.');
      return;
    }
    
    try {
      const hashedPassword = await hashPassword(password);
      
      const users = loadUsers();
      const user = users.find(u => u.username === username && u.passwordHash === hashedPassword);
      
      if (!user && username === FALLBACK_USERNAME && hashedPassword === FALLBACK_PASSWORD_HASH) {
        window.location.href = 'index.html';
      } else if (user) {
        window.location.href = 'index.html';
      } else {
        showError('Usuario o contraseña incorrectos. Inténtalo de nuevo.');
      }
    } catch (error) {
      console.error('Error en encriptación:', error);
      showError('Error al procesar la contraseña. Inténtalo de nuevo.');
    }
  });
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.style.display = 'block';
  document.getElementById('password').value = '';
}