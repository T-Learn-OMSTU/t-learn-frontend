export { createApiClient } from "./client";
export type {
  ApiClient,
  ApiClientConfig,
  ApiRequestOptions,
  QueryParams,
  QueryParamValue,
  ResponseType,
} from "./client";

export { ApiError, isApiError } from "./errors";
export type { ApiErrorOptions } from "./errors";

export { createAuthApi } from "./auth";
export type { AuthApi } from "./auth";

export type {
  AdminCreateWordRequest,
  AdminUpdateVocabularyRequest,
  AdminUpdateWordRequest,
  AdminUserStatisticsResponse,
  AdminUserSummary,
  AdminUserUpdateRoleRequest,
  AdminUsersListResponse,
  AdminWordsListResponse,
  AnswerRequest,
  AnswerResponse,
  ApiErrorBody,
  ApiSchemas,
  Card,
  CardDirection,
  LearningAction,
  MemorizedPerDayResponse,
  NewCard,
  ResetProgressResponse,
  RotationCard,
  SelectedVocabulary,
  SendOtpRequest,
  SendOtpResponse,
  UpdateSelectedVocabularyRequest,
  UserRole,
  VerifyRequest,
  VerifyResponse,
  VocabProgressResponse,
  VocabularySummary,
  Word,
  WordType,
  components,
  operations,
  paths,
} from "./types";
