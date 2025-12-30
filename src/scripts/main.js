'use strict';

const head = document.querySelector('thead');
const tableBody = document.querySelector('tbody');
const body = document.querySelector('body');

const sortConfig = { index: -1, direction: 'asc' };

// --- 1. Form Creation ---
function createForm() {
  const form = document.createElement('form');

  form.className = 'new-employee-form';
  form.noValidate = true;
  // Wyłączamy natywną walidację dla własnych powiadomień

  const fields = [
    { label: 'Name:', name: 'name', type: 'text' },
    { label: 'Position:', name: 'position', type: 'text' },
    {
      label: 'Office:',
      name: 'office',
      type: 'select',
      options: [
        'Tokyo',
        'Singapore',
        'London',
        'New York',
        'Edinburgh',
        'San Francisco',
      ],
    },
    { label: 'Age:', name: 'age', type: 'number' },
    { label: 'Salary:', name: 'salary', type: 'number' },
  ];

  fields.forEach((field) => {
    const label = document.createElement('label');

    label.textContent = field.label + ' ';

    let input;

    if (field.type === 'select') {
      input = document.createElement('select');

      field.options.forEach((opt) => {
        const option = document.createElement('option');

        option.value = opt;
        option.textContent = opt;
        input.appendChild(option);
      });
    } else {
      input = document.createElement('input');
      input.type = field.type;
    }

    input.name = field.name;
    input.dataset.qa = field.name;

    label.appendChild(input);
    form.appendChild(label);
  });

  const button = document.createElement('button');

  button.type = 'submit';
  button.textContent = 'Save to table';
  form.appendChild(button);

  body.appendChild(form);
  form.addEventListener('submit', handleFormSubmit);
}

// --- 2. Form Validation & Submission ---
function handleFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);

  // Zmienione nazwy, by linter nie zgłaszał błędu 'no-shadow' (global name)
  const empName = (formData.get('name') || '').trim();
  const empPos = (formData.get('position') || '').trim();
  const empOff = formData.get('office');
  const empAgeRaw = formData.get('age');
  const empSalRaw = formData.get('salary');

  // Walidacja: czy pola są puste
  if (!empName || !empPos || !empOff || !empAgeRaw || !empSalRaw) {
    showNotification('Error', 'All fields are required!', 'error');

    return;
  }

  // Walidacja: długość imienia
  if (empName.length < 4) {
    showNotification('Error', 'Name must be at least 4 characters.', 'error');

    return;
  }

  const ageNum = parseInt(empAgeRaw, 10);
  const salaryNum = parseInt(empSalRaw, 10);

  // Walidacja: wiek
  if (ageNum < 18 || ageNum > 90) {
    showNotification('Error', 'Age must be between 18 and 90.', 'error');

    return;
  }

  // REGEX: Formaty waluty z przecinkiem (odporne na locale systemowe)
  const salaryFormatted =
    '$' + salaryNum.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const newRow = tableBody.insertRow();

  newRow.innerHTML = `
    <td>${empName}</td>
    <td>${empPos}</td>
    <td>${empOff}</td>
    <td>${ageNum}</td>
    <td>${salaryFormatted}</td>
  `;

  showNotification('Success', 'Employee added!', 'success');
  form.reset();
}

// --- 3. Notifications ---
function showNotification(title, message, type) {
  const oldNote = document.querySelector('.notification');

  if (oldNote) {
    oldNote.remove();
  }

  const note = document.createElement('div');

  note.className = `notification ${type}`;
  note.dataset.qa = 'notification';
  note.innerHTML = `<span class="title">${title}</span><p>${message}</p>`;

  body.appendChild(note);

  setTimeout(() => {
    if (note.parentElement) {
      note.remove();
    }
  }, 3000);
}

// --- 4. Sorting ---
head.addEventListener('click', (e) => {
  const th = e.target.closest('th');

  if (!th) {
    return;
  }

  const index = th.cellIndex;

  if (sortConfig.index === index) {
    sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
  } else {
    sortConfig.index = index;
    sortConfig.direction = 'asc';
  }

  const rows = Array.from(tableBody.querySelectorAll('tr'));

  rows.sort((a, b) => {
    let v1 = a.cells[index].textContent.trim();
    let v2 = b.cells[index].textContent.trim();

    if (index === 3 || index === 4) {
      v1 = parseFloat(v1.replace(/[$,]/g, ''));
      v2 = parseFloat(v2.replace(/[$,]/g, ''));
    }

    if (sortConfig.direction === 'asc') {
      return v1 > v2 ? 1 : -1;
    } else {
      return v1 < v2 ? 1 : -1;
    }
  });

  rows.forEach((row) => tableBody.appendChild(row));
});

// --- 5. Row Selection ---
tableBody.addEventListener('click', (e) => {
  const row = e.target.closest('tr');

  if (!row) {
    return;
  }
  tableBody.querySelectorAll('tr').forEach((r) => r.classList.remove('active'));
  row.classList.add('active');
});

// --- 6. Double Click Edit (Optional) ---
tableBody.addEventListener('dblclick', (e) => {
  const cell = e.target.closest('td');

  if (!cell || cell.querySelector('input')) {
    return;
  }

  const originalValue = cell.textContent;
  const input = document.createElement('input');

  input.type = 'text';
  input.className = 'cell-input';
  input.value = originalValue;

  cell.textContent = '';
  cell.appendChild(input);
  input.focus();

  const save = () => {
    const newValue = input.value.trim();

    cell.textContent = newValue || originalValue;
  };

  input.addEventListener('blur', save);

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      save();
    }

    if (ev.key === 'Escape') {
      cell.textContent = originalValue;
    }
  });
});

createForm();
