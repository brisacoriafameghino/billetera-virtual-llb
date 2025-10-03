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

function saveUsers(users) {
  localStorage.setItem('walletUsers', JSON.stringify(users));
}

const registerForm = document.getElementById('register-form');
const errorEl = document.getElementById('register-error');
const successEl = document.getElementById('register-success');

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;

    errorEl.style.display = 'none';
    successEl.style.display = 'none';

    if (!username || !password || !confirmPassword) {
      showError('Por favor, completa todos los campos.');
      return;
    }
    
    if (password.length < 4) {
      showError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }
    
    if (password !== confirmPassword) {
      showError('Las contraseñas no coinciden.');
      return;
    }

    const users = loadUsers();
    if (users.find(user => user.username === username)) {
      showError('Este email ya está registrado. Inicia sesión o usa otro email.');
      return;
    }

    try {
      const hashedPassword = await hashPassword(password);
      
      const newUser  = { username, passwordHash: hashedPassword };
      users.push(newUser );
      saveUsers(users);
      
      showSuccess();
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);
      
    } catch (error) {
      console.error('Error en encriptación:', error);
      showError('Error al procesar la contraseña. Inténtalo de nuevo.');
    }
  });
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.style.display = 'block';
  document.getElementById('reg-password').value = '';
  document.getElementById('reg-confirm-password').value = '';
}

function showSuccess() {
  successEl.style.display = 'block';
  registerForm.querySelector('button').disabled = true;
}