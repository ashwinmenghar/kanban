import { getRepository } from '@/services';
import { handler, json } from '../_lib';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const stats = await getRepository().getDashboardStats();
  return json(stats);
});
