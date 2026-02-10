import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';

let dbReady = false;

export default async function handler(req, res) {
  if (!dbReady) {
    await connectDB();
    dbReady = true;
  }

  return app(req, res);
}
