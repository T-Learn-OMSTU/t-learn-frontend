import type { components, operations, paths } from "./schema";

export type { components, operations, paths };

export type ApiSchemas = components["schemas"];
export type ApiErrorBody = ApiSchemas["Error"];

// Auth
export type SendOtpRequest = ApiSchemas["SendOtpRequest"];
export type SendOtpResponse = ApiSchemas["SendOtpResponse"];
export type VerifyRequest = ApiSchemas["VerifyRequest"];
export type VerifyResponse = ApiSchemas["VerifyResponse"];

// Learning
export type Word = ApiSchemas["Word"];
export type WordType = Word["type"];
export type NewCard = ApiSchemas["NewCard"];
export type RotationCard = ApiSchemas["RotationCard"];
export type Card = ApiSchemas["Card"];
export type CardDirection = RotationCard["direction"];
export type AnswerRequest = ApiSchemas["AnswerRequest"];
export type LearningAction = AnswerRequest["action"];
export type AnswerResponse = ApiSchemas["AnswerResponse"];
export type ResetProgressResponse = ApiSchemas["ResetProgressResponse"];

// Vocabulary
export type VocabularySummary = ApiSchemas["VocabularySummary"];
export type SelectedVocabulary = ApiSchemas["SelectedVocabulary"];
export type UpdateSelectedVocabularyRequest = ApiSchemas["UpdateSelectedVocabularyRequest"];
export type AdminUpdateVocabularyRequest = ApiSchemas["AdminUpdateVocabularyRequest"];
export type AdminWordsListResponse = ApiSchemas["AdminWordsListResponse"];
export type AdminCreateWordRequest = ApiSchemas["AdminCreateWordRequest"];
export type AdminUpdateWordRequest = ApiSchemas["AdminUpdateWordRequest"];

// Statistics
export type MemorizedPerDayResponse = ApiSchemas["MemorizedPerDayResponse"];
export type VocabProgressResponse = ApiSchemas["VocabProgressResponse"];
export type AdminUserStatisticsResponse = ApiSchemas["AdminUserStatisticsResponse"];

// Users & Roles
export type AdminUserSummary = ApiSchemas["AdminUserSummary"];
export type UserRole = AdminUserSummary["role"];
export type AdminUsersListResponse = ApiSchemas["AdminUsersListResponse"];
export type AdminUserUpdateRoleRequest = ApiSchemas["AdminUserUpdateRoleRequest"];
