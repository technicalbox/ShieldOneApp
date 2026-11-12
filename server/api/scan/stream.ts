import { defineEventHandler, toRequest } from 'h3';
import { POST } from '../../../api/scan/stream';

export default defineEventHandler(async (event) => {
  const req = toRequest(event);
  return await POST(req);
});
