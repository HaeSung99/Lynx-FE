/**
 * NestJS API 에러 메시지 추출
 * - BadRequestException: message (string)
 * - ValidationPipe: message (string | string[])
 */
export function getApiErrorMessage(
  err: unknown,
  fallback = '요청을 처리할 수 없습니다.'
): string {
  const data = (err as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data;
  const msg = data?.message;
  if (!msg) return fallback;
  if (Array.isArray(msg)) return msg.join(' ');
  return String(msg);
}
