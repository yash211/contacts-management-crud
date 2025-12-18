import express, { type Request, type Response } from 'express';
import cors from 'cors';

type Contact = {
  id: string;
  name: string;
  email: string;
  phone?: string;
};

const contacts: Contact[] = [];
let nextId = 1;

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.get('/api/contacts', (_req: Request, res: Response) => {
  res.json(contacts);
});

app.get('/api/contacts/:id', (req: Request, res: Response) => {
  const contact = contacts.find((item) => item.id === req.params.id);

  if (!contact) {
    res.status(404).json({ message: 'Contact not found' });
    return;
  }

  res.json(contact);
});

app.post('/api/contacts', (req: Request, res: Response) => {
  const { name, email, phone } = (req.body ?? {}) as Partial<Contact>;

  if (!name || !email) {
    res.status(400).json({ message: 'Name and email are required' });
    return;
  }

  const contact: Contact = {
    id: String(nextId++),
    name: String(name).trim(),
    email: String(email).trim(),
    ...(phone ? { phone: String(phone).trim() } : {}),
  };

  contacts.push(contact);
  res.status(201).json(contact);
});

app.put('/api/contacts/:id', (req: Request, res: Response) => {
  const { name, email, phone } = (req.body ?? {}) as Partial<Contact>;

  if (!name || !email) {
    res.status(400).json({ message: 'Name and email are required' });
    return;
  }

  const index = contacts.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    res.status(404).json({ message: 'Contact not found' });
    return;
  }

  contacts[index] = {
    id: contacts[index].id,
    name: String(name).trim(),
    email: String(email).trim(),
    ...(phone ? { phone: String(phone).trim() } : {}),
  };

  res.json(contacts[index]);
});

app.delete('/api/contacts/:id', (req: Request, res: Response) => {
  const index = contacts.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    res.status(404).json({ message: 'Contact not found' });
    return;
  }

  contacts.splice(index, 1);
  res.status(204).send();
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

