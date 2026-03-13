const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const userPill = document.getElementById("userPill");
const logoutBtn = document.getElementById("logoutBtn");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const tabButtons = document.querySelectorAll(".tab-btn");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const registerName = document.getElementById("registerName");
const registerEmail = document.getElementById("registerEmail");
const registerPassword = document.getElementById("registerPassword");

const balanceValue = document.getElementById("balanceValue");
const incomeValue = document.getElementById("incomeValue");
const expenseValue = document.getElementById("expenseValue");
const savingsValue = document.getElementById("savingsValue");
const balanceHint = document.getElementById("balanceHint");
const savingsHint = document.getElementById("savingsHint");

const sideBalance = document.getElementById("sideBalance");
const sideGoalsCount = document.getElementById("sideGoalsCount");
const sideTransactionsCount = document.getElementById("sideTransactionsCount");

const insightsList = document.getElementById("insightsList");
const goalsList = document.getElementById("goalsList");
const goalsEmpty = document.getElementById("goalsEmpty");

const transactionsTableBody = document.getElementById("transactionsTableBody");
const transactionsEmpty = document.getElementById("transactionsEmpty");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterMonth = document.getElementById("filterMonth");

const transactionModal = document.getElementById("transactionModal");
const goalModal = document.getElementById("goalModal");

const openTransactionModal = document.getElementById("openTransactionModal");
const openGoalModal = document.getElementById("openGoalModal");
const closeTransactionModal = document.getElementById("closeTransactionModal");
const closeGoalModal = document.getElementById("closeGoalModal");

const transactionForm = document.getElementById("transactionForm");
const goalForm = document.getElementById("goalForm");

const transactionModalTitle = document.getElementById("transactionModalTitle");
const goalModalTitle = document.getElementById("goalModalTitle");

const transactionId = document.getElementById("transactionId");
const transactionDescription = document.getElementById("transactionDescription");
const transactionType = document.getElementById("transactionType");
const transactionCategory = document.getElementById("transactionCategory");
const transactionAmount = document.getElementById("transactionAmount");
const transactionDate = document.getElementById("transactionDate");

const goalId = document.getElementById("goalId");
const goalName = document.getElementById("goalName");
const goalTarget = document.getElementById("goalTarget");
const goalCurrent = document.getElementById("goalCurrent");

const toast = document.getElementById("toast");

let overviewChart = null;

function getUsers() {
  return JSON.parse(localStorage.getItem("lf_users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("lf_users", JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("lf_current_user"));
}

function setCurrentUser(user) {
  localStorage.setItem("lf_current_user", JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem("lf_current_user");
}

function getTransactionsKey(email) {
  return `lf_transactions_${email}`;
}

function getGoalsKey(email) {
  return `lf_goals_${email}`;
}

function getTransactions(email) {
  return JSON.parse(localStorage.getItem(getTransactionsKey(email))) || [];
}

function saveTransactions(email, transactions) {
  localStorage.setItem(getTransactionsKey(email), JSON.stringify(transactions));
}

function getGoals(email) {
  return JSON.parse(localStorage.getItem(getGoalsKey(email))) || [];
}

function saveGoals(email, goals) {
  localStorage.setItem(getGoalsKey(email), JSON.stringify(goals));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value) || 0);
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("pt-BR");
}

function getMonthLabel(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

function populateMonthFilter(transactions) {
  const selectedValue = filterMonth.value;
  const monthMap = new Map();

  transactions.forEach(transaction => {
    const date = new Date(transaction.date + "T00:00:00");
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    monthMap.set(key, label);
  });

  filterMonth.innerHTML = `<option value="all">Todos os meses</option>`;

  Array.from(monthMap.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      filterMonth.appendChild(option);
    });

  if ([...filterMonth.options].some(option => option.value === selectedValue)) {
    filterMonth.value = selectedValue;
  }
}

function switchTab(tab) {
  tabButtons.forEach(btn => btn.classList.remove("active"));
  loginForm.classList.remove("active");
  registerForm.classList.remove("active");

  if (tab === "login") {
    tabButtons[0].classList.add("active");
    loginForm.classList.add("active");
  } else {
    tabButtons[1].classList.add("active");
    registerForm.classList.add("active");
  }
}

tabButtons.forEach(button => {
  button.addEventListener("click", () => switchTab(button.dataset.tab));
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = registerName.value.trim();
  const email = registerEmail.value.trim().toLowerCase();
  const password = registerPassword.value.trim();

  if (!name || !email || !password) {
    showToast("Preencha todos os campos.");
    return;
  }

  const users = getUsers();
  const exists = users.some(user => user.email === email);

  if (exists) {
    showToast("Esse email já está cadastrado.");
    return;
  }

  const newUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email });

  registerForm.reset();
  updateUI();
  showToast("Conta criada com sucesso.");
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value.trim();

  const users = getUsers();
  const user = users.find(item => item.email === email && item.password === password);

  if (!user) {
    showToast("Email ou senha inválidos.");
    return;
  }

  setCurrentUser({ id: user.id, name: user.name, email: user.email });
  loginForm.reset();
  updateUI();
  showToast("Login realizado com sucesso.");
});

logoutBtn.addEventListener("click", () => {
  clearCurrentUser();
  updateUI();
  showToast("Você saiu da conta.");
});

function openModal(modal) {
  modal.classList.remove("hidden");
}

function closeModal(modal) {
  modal.classList.add("hidden");
}

openTransactionModal.addEventListener("click", () => {
  resetTransactionForm();
  openModal(transactionModal);
});

openGoalModal.addEventListener("click", () => {
  resetGoalForm();
  openModal(goalModal);
});

closeTransactionModal.addEventListener("click", () => closeModal(transactionModal));
closeGoalModal.addEventListener("click", () => closeModal(goalModal));

transactionModal.addEventListener("click", (e) => {
  if (e.target === transactionModal) closeModal(transactionModal);
});

goalModal.addEventListener("click", (e) => {
  if (e.target === goalModal) closeModal(goalModal);
});

function resetTransactionForm() {
  transactionModalTitle.textContent = "Nova transação";
  transactionId.value = "";
  transactionForm.reset();
  transactionType.value = "income";
  transactionCategory.value = "Salário";
  transactionDate.value = new Date().toISOString().split("T")[0];
}

function resetGoalForm() {
  goalModalTitle.textContent = "Nova meta";
  goalId.value = "";
  goalForm.reset();
}

transactionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const transactions = getTransactions(currentUser.email);

  const payload = {
    id: transactionId.value || crypto.randomUUID(),
    description: transactionDescription.value.trim(),
    type: transactionType.value,
    category: transactionCategory.value,
    amount: Number(transactionAmount.value),
    date: transactionDate.value
  };

  if (!payload.description || !payload.type || !payload.category || !payload.amount || !payload.date) {
    showToast("Preencha os campos da transação.");
    return;
  }

  const existingIndex = transactions.findIndex(item => item.id === payload.id);

  if (existingIndex >= 0) {
    transactions[existingIndex] = payload;
    showToast("Transação atualizada.");
  } else {
    transactions.push(payload);
    showToast("Transação criada com sucesso.");
  }

  saveTransactions(currentUser.email, transactions);
  closeModal(transactionModal);
  updateDashboard();
});

goalForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const goals = getGoals(currentUser.email);

  const payload = {
    id: goalId.value || crypto.randomUUID(),
    name: goalName.value.trim(),
    target: Number(goalTarget.value),
    current: Number(goalCurrent.value)
  };

  if (!payload.name || !payload.target && payload.target !== 0 || payload.current < 0) {
    showToast("Preencha corretamente os dados da meta.");
    return;
  }

  const existingIndex = goals.findIndex(item => item.id === payload.id);

  if (existingIndex >= 0) {
    goals[existingIndex] = payload;
    showToast("Meta atualizada.");
  } else {
    goals.push(payload);
    showToast("Meta criada com sucesso.");
  }

  saveGoals(currentUser.email, goals);
  closeModal(goalModal);
  updateDashboard();
});

function getFilteredTransactions(transactions) {
  const search = searchInput.value.trim().toLowerCase();
  const type = filterType.value;
  const month = filterMonth.value;

  return transactions.filter(item => {
    const descriptionMatch = item.description.toLowerCase().includes(search);
    const typeMatch = type === "all" ? true : item.type === type;

    let monthMatch = true;
    if (month !== "all") {
      const date = new Date(item.date + "T00:00:00");
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthMatch = key === month;
    }

    return descriptionMatch && typeMatch && monthMatch;
  });
}

function renderTransactions(transactions) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  populateMonthFilter(transactions);

  const filtered = getFilteredTransactions(transactions)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  transactionsTableBody.innerHTML = "";

  if (filtered.length === 0) {
    transactionsEmpty.classList.remove("hidden");
    return;
  }

  transactionsEmpty.classList.add("hidden");

  filtered.forEach(item => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><strong>${item.description}</strong></td>
      <td>${item.category}</td>
      <td>
        <span class="badge-type ${item.type === "income" ? "badge-income" : "badge-expense"}">
          ${item.type === "income" ? "Receita" : "Despesa"}
        </span>
      </td>
      <td>${formatDate(item.date)}</td>
      <td class="${item.type === "income" ? "amount-positive" : "amount-negative"}">
        ${item.type === "income" ? "+" : "-"} ${formatCurrency(item.amount)}
      </td>
      <td>
        <div class="table-actions">
          <button class="table-btn" data-edit-transaction="${item.id}">Editar</button>
          <button class="table-btn delete" data-delete-transaction="${item.id}">Excluir</button>
        </div>
      </td>
    `;

    transactionsTableBody.appendChild(row);
  });

  document.querySelectorAll("[data-edit-transaction]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-edit-transaction");
      const transaction = transactions.find(item => item.id === id);
      if (!transaction) return;

      transactionModalTitle.textContent = "Editar transação";
      transactionId.value = transaction.id;
      transactionDescription.value = transaction.description;
      transactionType.value = transaction.type;
      transactionCategory.value = transaction.category;
      transactionAmount.value = transaction.amount;
      transactionDate.value = transaction.date;

      openModal(transactionModal);
    });
  });

  document.querySelectorAll("[data-delete-transaction]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-delete-transaction");
      const updated = transactions.filter(item => item.id !== id);
      saveTransactions(currentUser.email, updated);
      showToast("Transação excluída.");
      updateDashboard();
    });
  });
}

function renderGoals(goals) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  goalsList.innerHTML = "";

  if (goals.length === 0) {
    goalsEmpty.classList.remove("hidden");
    return;
  }

  goalsEmpty.classList.add("hidden");

  goals.forEach(goal => {
    const percentage = goal.target > 0 ? Math.min((goal.current / goal.target) * 100, 100) : 0;
    const remaining = Math.max(goal.target - goal.current, 0);

    const card = document.createElement("div");
    card.className = "goal-card";

    card.innerHTML = `
      <div class="goal-top">
        <div>
          <h4>${goal.name}</h4>
          <p>${percentage.toFixed(0)}% concluído</p>
        </div>

        <div class="goal-actions">
          <button class="table-btn" data-edit-goal="${goal.id}">Editar</button>
          <button class="table-btn delete" data-delete-goal="${goal.id}">Excluir</button>
        </div>
      </div>

      <div class="progress">
        <div class="progress-fill" style="width: ${percentage}%"></div>
      </div>

      <div class="goal-meta">
        <span>Atual: ${formatCurrency(goal.current)}</span>
        <span>Meta: ${formatCurrency(goal.target)}</span>
        <span>Falta: ${formatCurrency(remaining)}</span>
      </div>
    `;

    goalsList.appendChild(card);
  });

  document.querySelectorAll("[data-edit-goal]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-edit-goal");
      const goal = goals.find(item => item.id === id);
      if (!goal) return;

      goalModalTitle.textContent = "Editar meta";
      goalId.value = goal.id;
      goalName.value = goal.name;
      goalTarget.value = goal.target;
      goalCurrent.value = goal.current;

      openModal(goalModal);
    });
  });

  document.querySelectorAll("[data-delete-goal]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-delete-goal");
      const updated = goals.filter(item => item.id !== id);
      saveGoals(currentUser.email, updated);
      showToast("Meta excluída.");
      updateDashboard();
    });
  });
}

function buildInsights(transactions, goals) {
  const insights = [];

  const incomes = transactions.filter(item => item.type === "income");
  const expenses = transactions.filter(item => item.type === "expense");

  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpense;

  if (balance > 0) {
    insights.push({
      title: "Saldo positivo",
      text: `Você está com saldo positivo de ${formatCurrency(balance)}. Continue controlando as despesas para manter esse ritmo.`
    });
  } else if (balance < 0) {
    insights.push({
      title: "Atenção ao orçamento",
      text: `Seu saldo está negativo em ${formatCurrency(Math.abs(balance))}. Reveja as categorias com maior gasto.`
    });
  } else {
    insights.push({
      title: "Saldo equilibrado",
      text: "Seu saldo está zerado. Um próximo passo interessante é criar uma margem de segurança positiva."
    });
  }

  const expenseByCategory = {};
  expenses.forEach(item => {
    expenseByCategory[item.category] = (expenseByCategory[item.category] || 0) + item.amount;
  });

  const topExpenseCategory = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1])[0];
  if (topExpenseCategory) {
    insights.push({
      title: "Categoria com maior gasto",
      text: `Sua maior saída está em ${topExpenseCategory[0]}, somando ${formatCurrency(topExpenseCategory[1])}.`
    });
  }

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currentMonthTransactions = transactions.filter(item => {
    const date = new Date(item.date + "T00:00:00");
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const currentMonthIncome = currentMonthTransactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const currentMonthExpense = currentMonthTransactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const projectedBalance = currentMonthIncome - currentMonthExpense;

  insights.push({
    title: "Previsão do mês",
    text: `Mantendo o ritmo atual, sua projeção de fechamento mensal está em ${formatCurrency(projectedBalance)}.`
  });

  const completedGoals = goals.filter(goal => goal.current >= goal.target).length;
  if (goals.length > 0) {
    insights.push({
      title: "Progresso das metas",
      text: `Você possui ${goals.length} meta(s) cadastrada(s) e ${completedGoals} já concluída(s).`
    });
  }

  return insights.slice(0, 4);
}

function renderInsights(transactions, goals) {
  const insights = buildInsights(transactions, goals);
  insightsList.innerHTML = "";

  insights.forEach(insight => {
    const card = document.createElement("div");
    card.className = "insight-card";
    card.innerHTML = `
      <strong>${insight.title}</strong>
      <p>${insight.text}</p>
    `;
    insightsList.appendChild(card);
  });
}

function buildChart(transactions) {
  const canvas = document.getElementById("overviewChart");
  if (!canvas) return;

  const monthlyMap = new Map();

  transactions.forEach(item => {
    const date = new Date(item.date + "T00:00:00");
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });

    if (!monthlyMap.has(key)) {
      monthlyMap.set(key, { label, income: 0, expense: 0 });
    }

    const bucket = monthlyMap.get(key);
    if (item.type === "income") bucket.income += item.amount;
    if (item.type === "expense") bucket.expense += item.amount;
  });

  const sorted = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([, value]) => value);

  const labels = sorted.map(item => item.label);
  const incomes = sorted.map(item => item.income);
  const expenses = sorted.map(item => item.expense);

  if (overviewChart) {
    overviewChart.destroy();
  }

  overviewChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Receitas",
          data: incomes,
          backgroundColor: "rgba(65, 211, 155, 0.75)",
          borderRadius: 10
        },
        {
          label: "Despesas",
          data: expenses,
          backgroundColor: "rgba(255, 107, 129, 0.75)",
          borderRadius: 10
        }
      ]
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "#dbe7ff"
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: "#9eb0d0"
          },
          grid: {
            color: "rgba(255,255,255,0.04)"
          }
        },
        y: {
          ticks: {
            color: "#9eb0d0",
            callback: (value) => `R$ ${value}`
          },
          grid: {
            color: "rgba(255,255,255,0.05)"
          }
        }
      }
    }
  });
}

function updateSummary(transactions, goals) {
  const totalIncome = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpense;

  const now = new Date();
  const monthTransactions = transactions.filter(item => {
    const date = new Date(item.date + "T00:00:00");
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const monthIncome = monthTransactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const monthExpense = monthTransactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const monthSavings = monthIncome - monthExpense;

  balanceValue.textContent = formatCurrency(balance);
  incomeValue.textContent = formatCurrency(totalIncome);
  expenseValue.textContent = formatCurrency(totalExpense);
  savingsValue.textContent = formatCurrency(monthSavings);

  sideBalance.textContent = formatCurrency(balance);
  sideGoalsCount.textContent = goals.length;
  sideTransactionsCount.textContent = transactions.length;

  if (balance > 0) {
    balanceHint.textContent = "Seu saldo está saudável e positivo.";
  } else if (balance < 0) {
    balanceHint.textContent = "Seu saldo exige atenção nas próximas despesas.";
  } else {
    balanceHint.textContent = "Seu saldo está neutro no momento.";
  }

  if (monthSavings > 0) {
    savingsHint.textContent = "Você está economizando neste mês.";
  } else if (monthSavings < 0) {
    savingsHint.textContent = "O mês atual está fechando no negativo.";
  } else {
    savingsHint.textContent = "Sem variação de economia no mês.";
  }
}

function updateDashboard() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const transactions = getTransactions(currentUser.email);
  const goals = getGoals(currentUser.email);

  updateSummary(transactions, goals);
  renderTransactions(transactions);
  renderGoals(goals);
  renderInsights(transactions, goals);
  buildChart(transactions);
}

function updateUI() {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
    userPill.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    return;
  }

  authSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");
  userPill.classList.remove("hidden");
  logoutBtn.classList.remove("hidden");
  userPill.textContent = `Olá, ${currentUser.name}`;

  updateDashboard();
}

searchInput.addEventListener("input", updateDashboard);
filterType.addEventListener("change", updateDashboard);
filterMonth.addEventListener("change", updateDashboard);

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal(transactionModal);
    closeModal(goalModal);
  }
});

updateUI();