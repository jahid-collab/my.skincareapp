import { createApplication } from "@specific-dev/framework";
import * as appSchema from './db/schema/schema.js';
import * as authSchema from './db/schema/auth-schema.js';
import { registerProductRoutes } from './routes/products.js';
import { registerRoutineRoutes } from './routes/routines.js';
import { registerRoutineStepRoutes } from './routes/routine-steps.js';
import { registerSkinLogRoutes } from './routes/skin-logs.js';

const schema = { ...appSchema, ...authSchema };

// Create application with schema for full database type support
export const app = await createApplication(schema);

// Export App type for use in route files
export type App = typeof app;

// Enable authentication with Apple and Google OAuth
app.withAuth();

// Register routes - add your route modules here
// IMPORTANT: Always use registration functions to avoid circular dependency issues
registerProductRoutes(app);
registerRoutineRoutes(app);
registerRoutineStepRoutes(app);
registerSkinLogRoutes(app);

await app.run();
app.logger.info('Application running');
