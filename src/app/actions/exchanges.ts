
"use server";

import { getCurrentUser } from "@/lib/server/auth";

import {
  createExchange as createExchangeOperation,
  joinExchange as joinExchangeOperation,
  getExchange as getExchangeOperation,
  saveWishlist as saveWishlistOperation,
  getMyWishlist as getMyWishlistOperation,
  getParticipants as getParticipantsOperation,
  generateDraw as generateDrawOperation,
  revealDraw as revealDrawOperation,
  getMyRecipient as getMyRecipientOperation,
  getMyExchanges as getMyExchangesOperation,
  getExchangeInvitationCode as getExchangeInvitationCodeOperation,
} from "@/lib/server/exchanges";

import type {
  CreateExchangeInput,
  JoinExchangeInput,
  GetExchangeInput,
  SaveWishlistInput,
  GetMyWishlistInput,
  GetParticipantsInput,
  GenerateDrawInput,
  RevealDrawInput,
  GetMyRecipientInput,
  GetMyExchangesInput,
  GetExchangeInvitationCodeInput,
} from "@/types/backend";

export async function checkWishlistAuthentication() {
  try {
    await getCurrentUser();
    return true;
  } catch {
    return false;
  }
}

export async function createExchange(input: CreateExchangeInput) {
  return createExchangeOperation(input);
}

export async function joinExchange(input: JoinExchangeInput) {
  return joinExchangeOperation(input);
}

export async function getExchange(input: GetExchangeInput) {
  return getExchangeOperation(input);
}

export async function saveWishlist(input: SaveWishlistInput) {
  return saveWishlistOperation(input);
}

export async function getMyWishlist(input: GetMyWishlistInput) {
  return getMyWishlistOperation(input);
}

export async function getParticipants(input: GetParticipantsInput) {
  return getParticipantsOperation(input);
}

export async function generateDraw(input: GenerateDrawInput) {
  return generateDrawOperation(input);
}

export async function revealDraw(input: RevealDrawInput) {
  return revealDrawOperation(input);
}

export async function getMyRecipient(input: GetMyRecipientInput) {
  return getMyRecipientOperation(input);
}

export async function getMyExchanges(input: GetMyExchangesInput) {
  return getMyExchangesOperation(input);
}

export async function getExchangeInvitationCode(
  input: GetExchangeInvitationCodeInput
) {
  return getExchangeInvitationCodeOperation(input);
}
