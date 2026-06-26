import { getRepository } from '@/services';
import { handler } from '../../../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ boardId: string }> };

export const GET = handler(async (_request, { params }: Ctx) => {
  const { boardId } = await params;
  const data = await getRepository().exportBoard(boardId);
  const filename = `${data.board.name.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase()}-export.json`;
  return new Response(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
});
