const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const dataFile = path.join(__dirname, 'data', 'fees.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function ensureDataFile() {
  try {
    await fs.access(dataFile);
  } catch {
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, '[]', 'utf8');
  }
}

async function readRecords() {
  await ensureDataFile();
  const content = await fs.readFile(dataFile, 'utf8');
  return JSON.parse(content || '[]');
}

async function writeRecords(records) {
  await fs.writeFile(dataFile, JSON.stringify(records, null, 2), 'utf8');
}

function validatePayload(payload) {
  const fields = ['studentName', 'studentId', 'className', 'fees'];
  for (const field of fields) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === '') {
      return `${field} is required`;
    }
  }

  if (Number.isNaN(Number(payload.fees)) || Number(payload.fees) < 0) {
    return 'fees must be a non-negative number';
  }

  return null;
}

app.get('/api/fees', async (req, res) => {
  try {
    const records = await readRecords();
    res.json(records);
  } catch (error) {
    console.error('Failed to load fee records:', error);
    res.status(500).json({ message: 'Failed to load fee records.' });
  }
});

app.get('/api/fees/:id', async (req, res) => {
  try {
    const records = await readRecords();
    const record = records.find((item) => item.id === req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    return res.json(record);
  } catch (error) {
    console.error('Failed to load fee record:', error);
    return res.status(500).json({ message: 'Failed to load fee record.' });
  }
});

app.post('/api/fees', async (req, res) => {
  try {
    const validationError = validatePayload(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const records = await readRecords();
    const newRecord = {
      id: `${Date.now()}`,
      studentName: String(req.body.studentName).trim(),
      studentId: String(req.body.studentId).trim(),
      className: String(req.body.className).trim(),
      fees: Number(req.body.fees),
      createdAt: new Date().toISOString()
    };

    records.unshift(newRecord);
    await writeRecords(records);
    return res.status(201).json(newRecord);
  } catch (error) {
    console.error('Failed to save fee record:', error);
    return res.status(500).json({ message: 'Failed to save fee record.' });
  }
});

app.put('/api/fees/:id', async (req, res) => {
  try {
    const validationError = validatePayload(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const records = await readRecords();
    const index = records.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const updatedRecord = {
      ...records[index],
      studentName: String(req.body.studentName).trim(),
      studentId: String(req.body.studentId).trim(),
      className: String(req.body.className).trim(),
      fees: Number(req.body.fees),
      updatedAt: new Date().toISOString()
    };

    records[index] = updatedRecord;
    await writeRecords(records);
    return res.json(updatedRecord);
  } catch (error) {
    console.error('Failed to update fee record:', error);
    return res.status(500).json({ message: 'Failed to update fee record.' });
  }
});

app.delete('/api/fees/:id', async (req, res) => {
  try {
    const records = await readRecords();
    const filteredRecords = records.filter((item) => item.id !== req.params.id);

    if (filteredRecords.length === records.length) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    await writeRecords(filteredRecords);
    return res.status(204).send();
  } catch (error) {
    console.error('Failed to delete fee record:', error);
    return res.status(500).json({ message: 'Failed to delete fee record.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

module.exports = app;

if (require.main === module) {
  ensureDataFile()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Student Fee Collection app is running on http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Failed to start server:', error);
      process.exit(1);
    });
}