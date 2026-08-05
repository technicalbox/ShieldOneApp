import { defineEventHandler, toRequest } from 'h3';
import { GET } from '../../api/health';

export default defineEventHandler(async (event) => {
  const req = toRequest(event);
  return await GET(req);
});
