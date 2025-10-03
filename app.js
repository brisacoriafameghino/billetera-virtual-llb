let balance = 2500.75;
const transactions = [
  { id: 1, type: 'deposit', amount: 500, description: 'Depósito inicial', date: '2025-10-01' },
  { id: 2, type: 'payment', amount: -120, description: 'Pago de luz', date: '2025-10-05' },
  { id: 3, type: 'transfer', amount: -300, description: 'Transferencia a María', date: '2025-10-10' },
];

const balanceEl = document.getElementById('balance');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const historyBody = document.getElementById('history-body');

function formatCurrency(amount) {
  return amount.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' });
}

function updateBalance() {
  if (balanceEl) {
    balanceEl.textContent = formatCurrency(balance);
  }
}

function renderHistory() {
  if (!historyBody) return;
  historyBody.innerHTML = '';
  transactions.slice().reverse().forEach(tx => {
    const tr = document.createElement('tr');

    const descTd = document.createElement('td');
    descTd.textContent = tx.description;

    const amountTd = document.createElement('td');
    amountTd.textContent = formatCurrency(tx.amount);
    amountTd.className = tx.amount > 0 ? 'amount-positive' : 'amount-negative';

    const dateTd = document.createElement('td');
    dateTd.textContent = tx.date;

    tr.appendChild(descTd);
    tr.appendChild(amountTd);
    tr.appendChild(dateTd);

    historyBody.appendChild(tr);
  });
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-tab');
    if (!target) return;

    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));

    tab.classList.add('active');
    const content = document.getElementById(target);
    if (content) content.classList.add('active');
  });
});

document.querySelectorAll('[data-action]').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.getAttribute('data-action');
    if (!action) return;
    const map = {
      'go-deposit': 'deposit',
      'go-withdraw': 'withdraw',
      'go-transfer': 'transfer',
      'go-services': 'services',
    };
    const targetTab = map[action];
    if (!targetTab) return;

    tabs.forEach(t => {
      if (t.getAttribute('data-tab') === targetTab) {
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    });
    tabContents.forEach(c => {
      if (c.id === targetTab) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });
  });
});

const depositForm = document.getElementById('deposit-form');
if (depositForm) {
  depositForm.addEventListener('submit', e => {
    e.preventDefault();
    const amountInput = document.getElementById('deposit-amount');
    if (!amountInput) return;
    const amount = parseFloat(amountInput.value);
    if (isNaN(amount) || amount <= 0) {
      alert('Ingrese un monto válido para depositar.');
      return;
    }
    balance += amount;
    transactions.push({
      id: Date.now(),
      type: 'deposit',
      amount,
      description: 'Depósito realizado',
      date: new Date().toISOString().split('T')[0],
    });
    updateBalance();
    renderHistory();
    alert(`Depósito de ${formatCurrency(amount)} realizado con éxito.`);
    depositForm.reset();
  });
}

const withdrawForm = document.getElementById('withdraw-form');
if (withdrawForm) {
  withdrawForm.addEventListener('submit', e => {
    e.preventDefault();
    const amountInput = document.getElementById('withdraw-amount');
    if (!amountInput) return;
    const amount = parseFloat(amountInput.value);
    if (isNaN(amount) || amount <= 0) {
      alert('Ingrese un monto válido para retirar.');
      return;
    }
    if (amount > balance) {
      alert('Fondos insuficientes para retirar esa cantidad.');
      return;
    }
    balance -= amount;
    transactions.push({
      id: Date.now(),
      type: 'withdraw',
      amount: -amount,
      description: 'Retiro realizado',
      date: new Date().toISOString().split('T')[0],
    });
    updateBalance();
    renderHistory();
    alert(`Retiro de ${formatCurrency(amount)} realizado con éxito.`);
    withdrawForm.reset();
  });
}

const transferForm = document.getElementById('transfer-form');
if (transferForm) {
  transferForm.addEventListener('submit', e => {
    e.preventDefault();
    const recipientInput = document.getElementById('transfer-recipient');
    const amountInput = document.getElementById('transfer-amount');
    if (!recipientInput || !amountInput) return;
    const recipient = recipientInput.value.trim();
    const amount = parseFloat(amountInput.value);
    if (!recipient) {
      alert('Ingrese un destinatario válido.');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      alert('Ingrese un monto válido para transferir.');
      return;
    }
    if (amount > balance) {
      alert('Fondos insuficientes para transferir esa cantidad.');
      return;
    }
    balance -= amount;
    transactions.push({
      id: Date.now(),
      type: 'transfer',
      amount: -amount,
      description: `Transferencia a ${recipient}`,
      date: new Date().toISOString().split('T')[0],
    });
    updateBalance();
    renderHistory();
    alert(`Transferencia de ${formatCurrency(amount)} a ${recipient} realizada con éxito.`);
    transferForm.reset();
  });
}

const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach(card => {
  card.addEventListener('click', () => {
    if (card.classList.contains('paid')) {
      alert('Este servicio ya ha sido pagado.');
      return;
    }

    const service = card.getAttribute('data-service');
    if (!service) return;
    const amount = 100;
    if (amount > balance) {
      alert('Fondos insuficientes para pagar este servicio.');
      return;
    }

    balance -= amount;
    transactions.push({
      id: Date.now(),
      type: 'payment',
      amount: -amount,
      description: `Pago de ${service}`,
      date: new Date().toISOString().split('T')[0],
    });

    card.classList.add('paid');
    const icon = card.querySelector('.icon');
    if (icon) {
      icon.innerHTML = '✅';
    }
    const serviceName = card.querySelector('span');
    if (serviceName) {
      serviceName.textContent = `${service} - Pagado`;
    }
    const amountEl = card.querySelector('.service-amount');
    if (amountEl) {
      amountEl.innerHTML = '<div class="service-status">Pagado</div>';
    }

    updateBalance();
    renderHistory();

    alert(`Pago de ${formatCurrency(amount)} para ${service} realizado con éxito.`);
  });
});

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    window.location.href = 'login.html';
  });
}

updateBalance();
renderHistory();