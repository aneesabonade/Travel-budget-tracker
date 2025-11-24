
let expenses = []; 
let currentFilter = "all";
let isDateAsc = true; 
const STORAGE_KEY = "expenses";


document.addEventListener("DOMContentLoaded", () => {
  
  const nameInput = document.getElementById("expense-name");
  const costInput = document.getElementById("expense-cost");
  const dateInput = document.getElementById("expense-date");
  const addBtn = document.getElementById("add-expense-btn");
  const sortBtn = document.getElementById("sort-date-btn");
  const filterButtons = document.querySelectorAll(".filter-btn");

  loadExpensesFromStorage();

  
  if (expenses.length === 0) {
    fetchSampleExpenses();
  } else {
    renderExpenses();
  }

  
  addBtn.addEventListener("click", () => {
    addExpenseFromInputs();
  });


  [nameInput, costInput, dateInput].forEach((input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        addExpenseFromInputs();
      }
    });
  });

 
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderExpenses();
    });
  });

  
  sortBtn.addEventListener("click", () => {
    isDateAsc = !isDateAsc;
    sortBtn.textContent = isDateAsc ? "מיין לפי תאריך ↑" : "מיין לפי תאריך ↓";
    renderExpenses();
  });

 
  function addExpenseFromInputs() {
    const name = nameInput.value.trim();
    const cost = Number(costInput.value);
    const date =
      dateInput.value || new Date().toISOString().slice(0, 10);


    if (!name) {
      alert("חסר שם הוצאה");
      return;
    }
    if (!cost || cost <= 0) {
      alert("הכנס עלות מספרית גדולה מאפס");
      return;
    }

    addExpense(name, cost, date);

    
    nameInput.value = "";
    costInput.value = "";
  
  }
});



function loadExpensesFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      expenses = JSON.parse(data);
    }
  } catch (err) {
    console.error("בעיה בקריאת localStorage", err);
    expenses = [];
  }
}


function saveExpensesToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (err) {
    console.error("בעיה בשמירה ל-localStorage", err);
  }
}


function addExpense(name, cost, date) {
  const newExpense = {
    id: Date.now(), 
    name,
    cost,
    date,
    isPaid: false,
  };

  expenses.push(newExpense);
  saveExpensesToStorage();
  renderExpenses();
}


function togglePaid(id) {
  const expense = expenses.find((e) => e.id === id);
  if (!expense) return;
  expense.isPaid = !expense.isPaid;
  saveExpensesToStorage();
  renderExpenses();
}


function deleteExpense(id) {
  expenses = expenses.filter((e) => e.id !== id);
  saveExpensesToStorage();
  renderExpenses();
}



function renderExpenses() {
  const listEl = document.getElementById("expenses-list");
  const totalEl = document.getElementById("total-expenses");
  const totalPaidEl = document.getElementById("total-paid");
  const totalUnpaidEl = document.getElementById("total-unpaid");

  listEl.innerHTML = "";

  let filtered = expenses.slice();

  
  if (currentFilter === "paid") {
    filtered = filtered.filter((e) => e.isPaid);
  } else if (currentFilter === "unpaid") {
    filtered = filtered.filter((e) => !e.isPaid);
  }

  
  filtered.sort((a, b) => {
    if (isDateAsc) {
      return a.date.localeCompare(b.date);
    } else {
      return b.date.localeCompare(a.date);
    }
  });

 
  filtered.forEach((expense) => {
    const li = document.createElement("li");
    li.className = "expense-item";
    if (expense.isPaid) {
      li.classList.add("paid");
    }

    
    const mainDiv = document.createElement("div");
    mainDiv.className = "expense-main";

    const titleSpan = document.createElement("span");
    titleSpan.className = "expense-title";
    titleSpan.textContent = expense.name;

    const metaDiv = document.createElement("div");
    metaDiv.className = "expense-meta";
    metaDiv.innerHTML = `
      <span>${expense.date}</span>
      <span>${expense.cost} ₪</span>
      <span>${expense.isPaid ? "שולם" : "לא שולם"}</span>
    `;

    mainDiv.appendChild(titleSpan);
    mainDiv.appendChild(metaDiv);

    
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "expense-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "toggle-paid-btn";
    if (expense.isPaid) {
      toggleBtn.classList.add("paid");
      toggleBtn.textContent = "סמן כלא שולם";
    } else {
      toggleBtn.textContent = "סמן כשולם";
    }

    toggleBtn.addEventListener("click", () => {
      togglePaid(expense.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "מחק";

    deleteBtn.addEventListener("click", () => {
      if (confirm("למחוק את ההוצאה?")) {
        deleteExpense(expense.id);
      }
    });

    actionsDiv.appendChild(toggleBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(mainDiv);
    li.appendChild(actionsDiv);

    listEl.appendChild(li);
  });

  
  const total = expenses.reduce((sum, e) => sum + Number(e.cost), 0);
  const totalPaid = expenses
    .filter((e) => e.isPaid)
    .reduce((sum, e) => sum + Number(e.cost), 0);
  const totalUnpaid = total - totalPaid;

  totalEl.textContent = total;
  totalPaidEl.textContent = totalPaid;
  totalUnpaidEl.textContent = totalUnpaid;
}



async function fetchSampleExpenses() {
  try {
    const res = await fetch(
      "https://jsonplaceholder.typicode.com/users?_limit=5"
    );
    const users = await res.json();

    const today = new Date().toISOString().slice(0, 10);

    const samples = users.map((user) => ({
      id: Date.now() + user.id,
      name: user.name, 
      cost: user.id * 10, 
      date: today,
      isPaid: false,
    }));

    expenses = expenses.concat(samples);
    saveExpensesToStorage();
    renderExpenses();
  } catch (err) {
    console.error("שגיאה ב-Fetch ל-API", err);
  }
}
