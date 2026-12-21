const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const specification = YAML.parse(fs.readFileSync(path.join(__dirname, 'swagger.yaml'), 'utf8'));

let contacts = [
  { id: 1, name: 'Иван Иванов', email: 'ivan@example.com', phone: '+79991234567' },
  { id: 2, name: 'Анна Смирнова', email: 'anna@example.com', phone: '+79997654321' }
];
let nextId = 3;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.redirect('/redoc'));
app.get('/redoc', (req, res) => res.sendFile(path.join(__dirname, 'public', 'redoc.html')));
app.get('/redoc.js', (req, res) => res.sendFile(require.resolve('redoc/bundles/redoc.standalone.js')));
app.get('/swagger.yaml', (req, res) => res.sendFile(path.join(__dirname, 'swagger.yaml')));
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(specification, { explorer: true }));

app.get('/api/contacts', (req, res) => res.json(contacts));
app.get('/api/contacts/:id', (req, res) => {
  const contact = contacts.find(item => item.id === Number(req.params.id));
  if (!contact) return res.status(404).json({ error: 'Контакт не найден' });
  res.json(contact);
});
app.post('/api/contacts', (req, res) => {
  const { name, email, phone } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof phone !== 'string' || !phone.trim()) {
    return res.status(400).json({ error: 'Необходимо указать name, email и phone' });
  }
  const contact = { id: nextId++, name: name.trim(), email: email.trim(), phone: phone.trim() };
  contacts.push(contact);
  res.status(201).json(contact);
});
app.put('/api/contacts/:id', (req, res) => {
  const contact = contacts.find(item => item.id === Number(req.params.id));
  if (!contact) return res.status(404).json({ error: 'Контакт не найден' });
  const { name, email, phone } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof phone !== 'string' || !phone.trim()) {
    return res.status(400).json({ error: 'Необходимо указать name, email и phone' });
  }
  Object.assign(contact, { name: name.trim(), email: email.trim(), phone: phone.trim() });
  res.json(contact);
});
app.delete('/api/contacts/:id', (req, res) => {
  const index = contacts.findIndex(item => item.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Контакт не найден' });
  contacts.splice(index, 1);
  res.status(204).end();
});

app.listen(port, '0.0.0.0', () => console.log(`Server started on port ${port}`));
