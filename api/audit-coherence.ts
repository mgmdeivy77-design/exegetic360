import {processAuditCoherence} from './_auditService.js';

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

export async function POST(request: Request): Promise<Response> {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json(
      {
        error:
          'El texto enviado supera el tamaño permitido para una sola auditoría. Reduce o divide el contenido.',
      },
      {status: 413, headers: {'Cache-Control': 'no-store'}},
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return Response.json(
      {error: 'Formato de solicitud inválido al enviar la auditoría.'},
      {status: 400, headers: {'Cache-Control': 'no-store'}},
    );
  }

  if (new TextEncoder().encode(rawText).length > MAX_BODY_BYTES) {
    return Response.json(
      {
        error:
          'El texto enviado supera el tamaño permitido para una sola auditoría. Reduce o divide el contenido.',
      },
      {status: 413, headers: {'Cache-Control': 'no-store'}},
    );
  }

  let body: unknown = {};
  try {
    body = rawText ? JSON.parse(rawText) : {};
  } catch {
    return Response.json(
      {error: 'Formato de solicitud inválido al enviar la auditoría.'},
      {status: 400, headers: {'Cache-Control': 'no-store'}},
    );
  }

  const result = await processAuditCoherence(body);
  return Response.json(result.body, {
    status: result.status,
    headers: {'Cache-Control': 'no-store'},
  });
}
