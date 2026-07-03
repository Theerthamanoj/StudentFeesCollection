const feeForm = document.getElementById('feeForm');
const formTitle = document.getElementById('formTitle');
const submitButton = document.getElementById('submitButton');
const resetButton = document.getElementById('resetButton');
const recordIdInput = document.getElementById('recordId');
const studentNameInput = document.getElementById('studentName');
const studentIdInput = document.getElementById('studentId');
const classNameInput = document.getElementById('className');
const feesInput = document.getElementById('fees');
const formMessage = document.getElementById('formMessage');
const feeTableBody = document.getElementById('feeTableBody');
const recordCount = document.getElementById('recordCount');
const totalFees = document.getElementById('totalFees');
const apiBaseUrl = window.location.protocol === 'file:' ? 'http://localhost:3000' : window.location.origin;

let records = [];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

function setMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle('error', isError);
}

function resetForm() {
  feeForm.reset();
  recordIdInput.value = '';
  formTitle.textContent = 'Add Student Fee';
  submitButton.textContent = 'Save Fee Record';
  setMessage('');
}

function populateForm(record) {
  recordIdInput.value = record.id;
  studentNameInput.value = record.studentName;
  studentIdInput.value = record.studentId;
  classNameInput.value = record.className;
  feesInput.value = record.fees;
  formTitle.textContent = 'Edit Student Fee';
  submitButton.textContent = 'Update Fee Record';
  setMessage(`Editing record for ${record.studentName}.`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateSummary() {
  recordCount.textContent = String(records.length);
  const total = records.reduce((sum, record) => sum + Number(record.fees), 0);
  totalFees.textContent = formatCurrency(total);
}

function renderTable() {
  if (!records.length) {
    feeTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">No fee records available.</td>
      </tr>
    `;
    updateSummary();
    return;
  }

  feeTableBody.innerHTML = records
    .map(
      (record) => `
        <tr>
          <td>${record.studentName}</td>
          <td>${record.studentId}</td>
          <td>${record.className}</td>
          <td><span class="amount-pill">${formatCurrency(record.fees)}</span></td>
          <td>
            <div class="action-group">
              <button class="action-button edit" type="button" data-action="edit" data-id="${record.id}">Edit</button>
              <button class="action-button delete" type="button" data-action="delete" data-id="${record.id}">Delete</button>
            </div>
          </td>
        </tr>
      `
    )
    .join('');

  updateSummary();
}

async function loadRecords() {
  try {
    const response = await fetch(`${apiBaseUrl}/api/fees`);
    if (!response.ok) {
      throw new Error('Unable to fetch records');
    }

    records = await response.json();
    renderTable();
  } catch (error) {
    console.error('Failed to load records:', error);
    setMessage('Failed to load records. Ensure the backend is running on http://localhost:3000.', true);
  }
}

async function saveRecord(payload) {
  const recordId = recordIdInput.value;
  const method = recordId ? 'PUT' : 'POST';
  const endpoint = recordId ? `${apiBaseUrl}/api/fees/${recordId}` : `${apiBaseUrl}/api/fees`;

  const response = await fetch(endpoint, {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Unable to save record');
  }

  return data;
}

async function deleteRecord(recordId) {
  const response = await fetch(`${apiBaseUrl}/api/fees/${recordId}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Unable to delete record');
  }
}

feeForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    studentName: studentNameInput.value.trim(),
    studentId: studentIdInput.value.trim(),
    className: classNameInput.value.trim(),
    fees: feesInput.value
  };

  try {
    await saveRecord(payload);
    await loadRecords();
    resetForm();
    setMessage('Fee record saved successfully.');
  } catch (error) {
    setMessage(error.message, true);
  }
});

feeTableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const { action, id } = button.dataset;
  const record = records.find((item) => item.id === id);

  if (action === 'edit' && record) {
    populateForm(record);
    return;
  }

  if (action === 'delete' && record) {
    const confirmed = window.confirm(`Delete fee record for ${record.studentName}?`);
    if (!confirmed) {
      return;
    }

    try {
      await deleteRecord(id);
      records = records.filter((item) => item.id !== id);
      renderTable();
      if (recordIdInput.value === id) {
        resetForm();
      }
      setMessage('Fee record deleted successfully.');
    } catch (error) {
      setMessage(error.message, true);
    }
  }
});

resetButton.addEventListener('click', resetForm);

loadRecords();