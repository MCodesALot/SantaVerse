
// ==========================================
// SHARED RESPONSE TYPES
// ==========================================

export interface BackendError {
  code: string;
  message: string;
}

export type BackendResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: BackendError;
    };

// ==========================================
// CORE DATA MODELS
// ==========================================

export type ExchangeStatus = "open" | "closed" | "drawn";

export interface Exchange {
  id: string;
  name: string;
  description: string | null;
  giftBudget: number;
  currency: string;
  maxParticipants: number;
  exchangeDate: string | null;
  registrationDeadline: string | null;
  status: ExchangeStatus;
  revealedAt: string | null;
}

export interface Participant {
  id: string;
  displayName: string;
  joinedAt: string;
  wishlistCompleted: boolean;
}

export interface Wishlist {
  id: string;
  participantId: string;
  giftIdeas: string[];
  interests: string | null;
  preferences: string | null;
  thingsToAvoid: string | null;
  updatedAt: string;
}

// ==========================================
// OPERATION INPUT TYPES
// ==========================================

export type GetMyExchangesInput = Record<string, never>;

export interface CreateExchangeInput {
  name: string;
  description?: string | null;
  giftBudget: number;
  currency?: string;
  maxParticipants: number;
  exchangeDate?: string | null;
  registrationDeadline?: string | null;
}

export interface JoinExchangeInput {
  invitationCode: string;
  displayName: string;
}

export interface GetExchangeInput {
  exchangeId: string;
}
export interface GetExchangeInvitationCodeInput {
  exchangeId: string;
}

export interface SaveWishlistInput {
  exchangeId: string;
  giftIdeas: string[];
  interests?: string | null;
  preferences?: string | null;
  thingsToAvoid?: string | null;
}

export interface GetMyWishlistInput {
  exchangeId: string;
}

export interface GetParticipantsInput {
  exchangeId: string;
}

export interface GenerateDrawInput {
  exchangeId: string;
}

export interface RevealDrawInput {
  exchangeId: string;
}

export interface GetMyRecipientInput {
  exchangeId: string;
}

// ==========================================
// OPERATION OUTPUT TYPES
// ==========================================

export type MyExchangeRole = "organizer" | "participant" | "both";

export interface MyExchange extends Exchange {
  participantCount: number;
  role: MyExchangeRole;
}

export interface GetMyExchangesResult {
  exchanges: MyExchange[];
}

export interface CreateExchangeResult {
  exchange: Exchange;
  invitationCode: string;
}

export interface JoinExchangeResult {
  participant: Participant;
  exchangeId: string;
}

export interface GetExchangeResult {
  exchange: Exchange;
  participantCount: number;
}
export interface GetExchangeInvitationCodeResult {
  invitationCode: string;
}

export interface SaveWishlistResult {
  wishlist: Wishlist;
}

export interface GetMyWishlistResult {
  wishlist: Wishlist | null;
}

export interface GetParticipantsResult {
  participants: Participant[];
}

export interface GenerateDrawResult {
  assignmentCount: number;
  regenerated: boolean;
  incompleteWishlistCount: number;
}

export interface RevealDrawResult {
  revealedAt: string;
}

export interface GetMyRecipientResult {
  recipient: Participant;
  wishlist: Wishlist | null;
}
