import express from 'express';
import { shipmentRoutes } from './routes/shipmentRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// --- Middleware ---
app.use(express.json());

// --- Routes ---
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/shipments', shipmentRoutes);

// --- Error handling (must be registered last) ---
app.use(errorHandler);

export { app };
