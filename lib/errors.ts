/** 화면에 그대로 띄울 수 있는 문장을 담은 오류 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public detail?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export const unauthenticated = () =>
  new ApiError(401, "UNAUTHENTICATED", "로그인이 필요합니다");
export const forbidden = (message = "권한이 없습니다") =>
  new ApiError(403, "FORBIDDEN", message);
export const notFound = (message = "찾을 수 없습니다") =>
  new ApiError(404, "NOT_FOUND", message);
export const rule = (code: string, message: string, detail?: Record<string, unknown>) =>
  new ApiError(422, code, message, detail);
export const conflict = (code: string, message: string, detail?: Record<string, unknown>) =>
  new ApiError(409, code, message, detail);
