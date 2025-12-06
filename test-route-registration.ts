import express, { Request, Response } from 'express';
import camonoffRoutes from './src/routes/camonoff/camonoff.routes';

const app = express();
app.use(express.json());

// Register camonoff routes
console.log('Registering camonoff routes...');
app.use('/api/camonoff', camonoffRoutes);
console.log('✅ Routes registered');

// List all registered routes
app._router.stack.forEach((middleware: any) => {
  if (middleware.route) {
    console.log(`Route: ${Object.keys(middleware.route.methods).join(', ').toUpperCase()} ${middleware.route.path}`);
  } else if (middleware.name === 'router') {
    console.log(`Router mounted at: ${middleware.regexp}`);
    if (middleware.handle && middleware.handle.stack) {
      middleware.handle.stack.forEach((handler: any) => {
        if (handler.route) {
          console.log(`  -> ${Object.keys(handler.route.methods).join(', ').toUpperCase()} ${handler.route.path}`);
        }
      });
    }
  }
});

// Test endpoint
app.get('/test', (req: Request, res: Response) => {
  res.json({ message: 'Test server running' });
});

const PORT = 3003;
app.listen(PORT, () => {
  console.log(`\n🚀 Test server running on port ${PORT}`);
  console.log(`\nTest the route:`);
  console.log(`  curl http://localhost:${PORT}/api/camonoff/device/c8155800002f`);
  console.log(`\nPress Ctrl+C to stop\n`);
});

