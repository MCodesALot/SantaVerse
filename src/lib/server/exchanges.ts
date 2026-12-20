import "server-only";

import { randomInt } from "node:crypto";

import { getCurrentUser, UnauthorizedError } from "./auth";
import { getDbPool } from "./db";

import type {
  BackendResponse,
  CreateExchangeInput,
  CreateExchangeResult,
  Exchange,
  JoinExchangeInput,
  JoinExchangeResult,
  Participant,
  GetExchangeResult,
  SaveWishlistInput,
  SaveWishlistResult,
  Wishlist,
  GetMyWishlistResult,
  GetParticipantsResult,
  GenerateDrawResult,
  RevealDrawResult,
  GetMyRecipientResult,
  GetExchangeInput,
  GetMyWishlistInput,
  GetParticipantsInput,
  GenerateDrawInput,
  RevealDrawInput,
  GetMyRecipientInput,
  GetMyExchangesInput,
  GetMyExchangesResult,
  MyExchange,
  MyExchangeRole,
  GetExchangeInvitationCodeInput,
  GetExchangeInvitationCodeResult,
} from "@/types/backend";

// Generate a secure, random invitation code.
function generateInvitationCode(): string {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  return Array.from(
    { length: 8 },
    () => characters[randomInt(characters.length)]
  ).join("");
}

// Convert database dates into ISO strings.
function toISOString(value: Date | string | null): string | null {
  if (value === null) return null;

  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

function validateCreateExchangeInput(
  input: CreateExchangeInput
): string | null {
  if (!input || typeof input !== "object") {
    return "Invalid exchange details.";
  }

  if (
    typeof input.name !== "string" ||
    input.name.trim().length === 0 ||
    input.name.trim().length > 100
  ) {
    return "Exchange name must be between 1 and 100 characters.";
  }

  if (
    typeof input.giftBudget !== "number" ||
    !Number.isFinite(input.giftBudget) ||
    input.giftBudget <= 0
  ) {
    return "Gift budget must be a positive number.";
  }

  if (
    !Number.isInteger(input.maxParticipants) ||
    input.maxParticipants < 3
  ) {
    return "An exchange must allow at least 3 participants.";
  }

  if (
    input.description != null &&
    (typeof input.description !== "string" ||
      input.description.length > 1000)
  ) {
    return "Description cannot exceed 1000 characters.";
  }

  if (
    input.currency !== undefined &&
    (typeof input.currency !== "string" ||
      !/^[A-Za-z]{3}$/.test(input.currency))
  ) {
    return "Currency must be a valid three-letter code.";
  }

  for (const date of [
    input.exchangeDate,
    input.registrationDeadline,
  ]) {
    if (
      date != null &&
      (typeof date !== "string" ||
        !Number.isFinite(Date.parse(date)))
    ) {
      return "Please provide valid exchange dates.";
    }
  }

  if (
    input.exchangeDate &&
    input.registrationDeadline &&
    Date.parse(input.registrationDeadline) >
      Date.parse(input.exchangeDate)
  ) {
    return "Registration deadline cannot be after the exchange date.";
  }

  return null;
}
interface ExchangeRow {
  id: string;
  name: string;
  description: string | null;
  gift_budget: string | number;
  currency: string;
  max_participants: number;
  exchange_date: Date | string | null;
  registration_deadline: Date | string | null;
  status: "open" | "closed" | "drawn";
  revealed_at: Date | string | null;
}
interface MyExchangeRow extends ExchangeRow {
  participant_count: string;
  is_organizer: boolean;
  is_participant: boolean;
}

export async function createExchange(
  input: CreateExchangeInput
): Promise<BackendResponse<CreateExchangeResult>> {
  // 1. Validate the incoming data.
  const validationError = validateCreateExchangeInput(input);

  if (validationError) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: validationError,
      },
    };
  }

  try {
    // 2. Identify the authenticated organizer.
    const user = await getCurrentUser();

    // 3. Get the database connection pool.
    const pool = await getDbPool();

    // 4. Try generating a unique invitation code.
    for (let attempt = 0; attempt < 5; attempt++) {
      const invitationCode = generateInvitationCode();

      try {
        // 5. Insert the exchange into PostgreSQL.
        const result = await pool.query<ExchangeRow>(
          `INSERT INTO public.exchanges (
            organizer_id,
            name,
            description,
            gift_budget,
            currency,
            max_participants,
            exchange_date,
            registration_deadline,
            invitation_code
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING
            id,
            name,
            description,
            gift_budget,
            currency,
            max_participants,
            exchange_date,
            registration_deadline,
            status,
            revealed_at`,
          [
            user.id,
            input.name.trim(),
            input.description?.trim() || null,
            input.giftBudget,
            (input.currency ?? "INR").toUpperCase(),
            input.maxParticipants,
            input.exchangeDate ?? null,
            input.registrationDeadline ?? null,
            invitationCode,
          ]
        );

        const row = result.rows[0];

        if (!row) {
          throw new Error("Exchange creation returned no record.");
        }

        // 6. Convert database fields into our shared contract.
        const exchange: Exchange = {
          id: row.id,
          name: row.name,
          description: row.description,
          giftBudget: Number(row.gift_budget),
          currency: row.currency,
          maxParticipants: row.max_participants,
          exchangeDate: toISOString(row.exchange_date),
          registrationDeadline: toISOString(
            row.registration_deadline
          ),
          status: row.status,
          revealedAt: toISOString(row.revealed_at),
        };

        return {
          success: true,
          data: {
            exchange,
            invitationCode,
          },
        };
      } catch (error: unknown) {
                const isInvitationCodeCollision =
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === "23505" &&
          "constraint" in error &&
          error.constraint === "exchanges_invitation_code_key";
                if (isInvitationCodeCollision) {
          if (attempt < 4) {
            continue;
          }
          break;
        }

        throw error;
      }
    }

    return {
      success: false,
      error: {
        code: "INVITATION_CODE_GENERATION_FAILED",
        message: "Unable to generate a unique invitation code.",
      },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to create an exchange.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "EXCHANGE_CREATION_FAILED",
        message: "Unable to create the exchange. Please try again.",
      },
    };
  }
}
function validateJoinExchangeInput(
  input: JoinExchangeInput
): string | null {
  if (!input || typeof input !== "object") {
    return "Invalid joining details.";
  }

  if (
    typeof input.invitationCode !== "string" ||
    !/^[A-HJ-NP-Z2-9]{8}$/.test(
      input.invitationCode.trim().toUpperCase()
    )
  ) {
    return "Please enter a valid 8-character invitation code.";
  }

  if (
    typeof input.displayName !== "string" ||
    input.displayName.trim().length < 2 ||
    input.displayName.trim().length > 50
  ) {
    return "Display name must be between 2 and 50 characters.";
  }

  return null;
}
interface JoinExchangeRow {
  id: string;
  display_name: string;
  joined_at: Date | string;
  wishlist_completed: boolean;
}
function validateSaveWishlistInput(
  input: SaveWishlistInput
): string | null {
  if (!input || typeof input !== "object") {
    return "Invalid wishlist details.";
  }

  if (
    typeof input.exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      input.exchangeId
    )
  ) {
    return "Invalid exchange ID.";
  }

  if (
    !Array.isArray(input.giftIdeas) ||
    input.giftIdeas.length < 1 ||
    input.giftIdeas.length > 20
  ) {
    return "Please provide between 1 and 20 gift ideas.";
  }

  for (const idea of input.giftIdeas) {
    if (
      typeof idea !== "string" ||
      idea.trim().length === 0 ||
      idea.trim().length > 200
    ) {
      return "Each gift idea must be between 1 and 200 characters.";
    }
  }

  const optionalFields = [
    input.interests,
    input.preferences,
    input.thingsToAvoid,
  ];

  for (const field of optionalFields) {
    if (
      field != null &&
      (typeof field !== "string" || field.length > 1000)
    ) {
      return "Optional wishlist descriptions cannot exceed 1000 characters.";
    }
  }

  return null;
}

export async function joinExchange(
  input: JoinExchangeInput
): Promise<BackendResponse<JoinExchangeResult>> {
  const validationError = validateJoinExchangeInput(input);

  if (validationError) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: validationError,
      },
    };
  }

  let client;

  try {
    const user = await getCurrentUser();
    const pool = await getDbPool();

    client = await pool.connect();

    await client.query("BEGIN");

    // 1. Find and lock the exchange.
    const exchangeResult = await client.query<{
      id: string;
      status: string;
      max_participants: number;
      deadline_passed: boolean;
    }>(
      `SELECT
         id,
         status,
         max_participants,
         (
           registration_deadline IS NOT NULL
           AND registration_deadline <= NOW()
         ) AS deadline_passed
       FROM public.exchanges
       WHERE invitation_code = $1
       FOR UPDATE`,
      [input.invitationCode.trim().toUpperCase()]
    );

    const exchange = exchangeResult.rows[0];

    if (!exchange) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "EXCHANGE_NOT_FOUND",
          message: "Invalid invitation code.",
        },
      };
    }

    // 2. Check whether registration is open.
    if (exchange.status !== "open") {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "REGISTRATION_CLOSED",
          message: "This exchange is no longer accepting participants.",
        },
      };
    }

    if (exchange.deadline_passed) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "REGISTRATION_DEADLINE_PASSED",
          message: "The registration deadline has passed.",
        },
      };
    }

    // 3. Prevent duplicate participation.
    const existingParticipant = await client.query(
      `SELECT id
       FROM public.participants
       WHERE exchange_id = $1 AND user_id = $2`,
      [exchange.id, user.id]
    );

    if (existingParticipant.rowCount && existingParticipant.rowCount > 0) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "ALREADY_JOINED",
          message: "You have already joined this exchange.",
        },
      };
    }

    // 4. Check the participant limit.
    const countResult = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM public.participants
       WHERE exchange_id = $1`,
      [exchange.id]
    );

    const participantCount = Number(countResult.rows[0].count);

    if (participantCount >= exchange.max_participants) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "EXCHANGE_FULL",
          message: "This exchange has reached its participant limit.",
        },
      };
    }

    // 5. Add the participant.
    const participantResult = await client.query<JoinExchangeRow>(
      `INSERT INTO public.participants (
         exchange_id,
         user_id,
         display_name
       )
       VALUES ($1, $2, $3)
       RETURNING id, display_name, joined_at, wishlist_completed`,
      [
        exchange.id,
        user.id,
        input.displayName.trim(),
      ]
    );

    const row = participantResult.rows[0];

    if (!row) {
      throw new Error("Participant insertion returned no record.");
    }

    await client.query("COMMIT");

    return {
      success: true,
      data: {
        exchangeId: exchange.id,
        participant: {
          id: row.id,
          displayName: row.display_name,
          joinedAt: toISOString(row.joined_at)!,
          wishlistCompleted: row.wishlist_completed,
        },
      },
    };
  } catch (error: unknown) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original error.
      }
    }

    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to join an exchange.",
        },
      };
    }

    const isUniqueViolation =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505";

    if (isUniqueViolation) {
      return {
        success: false,
        error: {
          code: "ALREADY_JOINED",
          message: "You have already joined this exchange.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "JOIN_EXCHANGE_FAILED",
        message: "Unable to join the exchange. Please try again.",
      },
    };
  } finally {
    client?.release();
  }
}
interface GetExchangeRow {
  id: string;
  name: string;
  description: string | null;
  gift_budget: string | number;
  currency: string;
  max_participants: number;
  exchange_date: Date | string | null;
  registration_deadline: Date | string | null;
  status: "open" | "closed" | "drawn";
  revealed_at: Date | string | null;
  participant_count: string;
}

export async function getExchange(
  input: GetExchangeInput
): Promise<BackendResponse<GetExchangeResult>> {
  // 1. Validate the exchange ID.
  const { exchangeId } = input;
  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      exchangeId
    )
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  try {
    // 2. Authenticate the current user.
    const user = await getCurrentUser();

    // 3. Get the database connection.
    const pool = await getDbPool();

    // 4. Retrieve the exchange only if the user is a member or organizer.
    const result = await pool.query<GetExchangeRow>(
      `SELECT
         e.id,
         e.name,
         e.description,
         e.gift_budget,
         e.currency,
         e.max_participants,
         e.exchange_date,
         e.registration_deadline,
         e.status,
         e.revealed_at,
         (
           SELECT COUNT(*)::text
           FROM public.participants p
           WHERE p.exchange_id = e.id
         ) AS participant_count
       FROM public.exchanges e
       WHERE e.id = $1
         AND (
           e.organizer_id = $2
           OR EXISTS (
             SELECT 1
             FROM public.participants p
             WHERE p.exchange_id = e.id
               AND p.user_id = $2
           )
         )`,
      [exchangeId, user.id]
    );

    const row = result.rows[0];

    // 5. Do not reveal whether an inaccessible exchange exists.
    if (!row) {
      return {
        success: false,
        error: {
          code: "EXCHANGE_NOT_FOUND",
          message: "Exchange not found or you do not have access.",
        },
      };
    }

    // 6. Map database fields to our shared contract.
    const exchange: Exchange = {
      id: row.id,
      name: row.name,
      description: row.description,
      giftBudget: Number(row.gift_budget),
      currency: row.currency,
      maxParticipants: row.max_participants,
      exchangeDate: toISOString(row.exchange_date),
      registrationDeadline: toISOString(row.registration_deadline),
      status: row.status,
      revealedAt: toISOString(row.revealed_at),
    };

    return {
      success: true,
      data: {
        exchange,
        participantCount: Number(row.participant_count),
      },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to view this exchange.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GET_EXCHANGE_FAILED",
        message: "Unable to retrieve exchange details.",
      },
    };
  }
}
export async function getExchangeInvitationCode(
  input: GetExchangeInvitationCodeInput
): Promise<BackendResponse<GetExchangeInvitationCodeResult>> {
  const { exchangeId } = input;

  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exchangeId)
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  try {
    const user = await getCurrentUser();
    const pool = await getDbPool();

    const result = await pool.query<{ invitation_code: string }>(
      `SELECT invitation_code
       FROM public.exchanges
       WHERE id = $1
         AND organizer_id = $2`,
      [exchangeId, user.id]
    );

    const row = result.rows[0];

    if (!row) {
      return {
        success: false,
        error: {
          code: "EXCHANGE_NOT_FOUND",
          message: "Exchange not found or you do not have permission.",
        },
      };
    }

    return {
      success: true,
      data: {
        invitationCode: row.invitation_code,
      },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to retrieve the invitation code.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GET_INVITATION_CODE_FAILED",
        message: "Unable to retrieve the invitation code.",
      },
    };
  }
}
export async function getMyExchanges(
    input: GetMyExchangesInput
): Promise<BackendResponse<GetMyExchangesResult>> {
      void input;
  try {
    // 1. Authenticate the current user.
    const user = await getCurrentUser();

    // 2. Get the database connection.
    const pool = await getDbPool();

    // 3. Retrieve all exchanges where the user is organizer or participant.
    const result = await pool.query<MyExchangeRow>(
      `SELECT
         e.id,
         e.name,
         e.description,
         e.gift_budget,
         e.currency,
         e.max_participants,
         e.exchange_date,
         e.registration_deadline,
         e.status,
         e.revealed_at,
         (
           SELECT COUNT(*)::text
           FROM public.participants p
           WHERE p.exchange_id = e.id
         ) AS participant_count,
         (e.organizer_id = $1) AS is_organizer,
         EXISTS (
           SELECT 1
           FROM public.participants p
           WHERE p.exchange_id = e.id
             AND p.user_id = $1
         ) AS is_participant
       FROM public.exchanges e
       WHERE e.organizer_id = $1
         OR EXISTS (
           SELECT 1
           FROM public.participants p
           WHERE p.exchange_id = e.id
             AND p.user_id = $1
         )
       ORDER BY e.exchange_date ASC NULLS LAST, e.name ASC`,
      [user.id]
    );

    // 4. Map database records to the shared contract.
    const exchanges: MyExchange[] = result.rows.map((row) => {
      let role: MyExchangeRole;

      if (row.is_organizer && row.is_participant) {
        role = "both";
      } else if (row.is_organizer) {
        role = "organizer";
      } else {
        role = "participant";
      }

      return {
        id: row.id,
        name: row.name,
        description: row.description,
        giftBudget: Number(row.gift_budget),
        currency: row.currency,
        maxParticipants: row.max_participants,
        exchangeDate: toISOString(row.exchange_date),
        registrationDeadline: toISOString(
          row.registration_deadline
        ),
        status: row.status,
        revealedAt: toISOString(row.revealed_at),
        participantCount: Number(row.participant_count),
        role,
      };
    });

    return {
      success: true,
      data: {
        exchanges,
      },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to view your exchanges.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GET_MY_EXCHANGES_FAILED",
        message: "Unable to retrieve your exchanges.",
      },
    };
  }
}
interface WishlistRow {
  id: string;
  participant_id: string;
  gift_ideas: string[];
  interests: string | null;
  preferences: string | null;
  things_to_avoid: string | null;
  updated_at: Date | string;
}

export async function saveWishlist(
  input: SaveWishlistInput
): Promise<BackendResponse<SaveWishlistResult>> {
  const validationError = validateSaveWishlistInput(input);

  if (validationError) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: validationError,
      },
    };
  }

  let client;

  try {
    // 1. Authenticate the participant.
    const user = await getCurrentUser();

    const pool = await getDbPool();
    client = await pool.connect();

    await client.query("BEGIN");
    // 2. Lock the exchange before checking wishlist editing restrictions.
    const exchangeResult = await client.query<{
      status: "open" | "closed" | "drawn";
      revealed_at: Date | string | null;
    }>(
      `SELECT status, revealed_at
       FROM public.exchanges
       WHERE id = $1
       FOR UPDATE`,
      [input.exchangeId]
    );

    const exchange = exchangeResult.rows[0];

    if (!exchange) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "EXCHANGE_NOT_FOUND",
          message: "Exchange not found.",
        },
      };
    }

    // 3. Verify that the authenticated user belongs to this exchange.
    const participantResult = await client.query<{ id: string }>(
      `SELECT id
       FROM public.participants
       WHERE exchange_id = $1
         AND user_id = $2
       FOR UPDATE`,
      [input.exchangeId, user.id]
    );

    const participant = participantResult.rows[0];

    if (!participant) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "NOT_A_PARTICIPANT",
          message: "You must join this exchange before saving a wishlist.",
        },
      };
    }

    // 4. Enforce draw and registration locking.
    if (exchange.status === "drawn" || exchange.revealed_at !== null) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "WISHLIST_LOCKED",
          message: "Wishlists cannot be changed after the draw has been generated.",
        },
      };
    }

    // Check the deadline after acquiring the exchange lock, using database time.
    const deadlineResult = await client.query<{
      registration_deadline_passed: boolean;
    }>(
      `SELECT (
         registration_deadline IS NOT NULL
         AND registration_deadline <= clock_timestamp()
       ) AS registration_deadline_passed
       FROM public.exchanges
       WHERE id = $1`,
      [input.exchangeId]
    );

    const registrationDeadlinePassed =
      deadlineResult.rows[0]?.registration_deadline_passed ?? false;

    if (exchange.status === "closed" || registrationDeadlinePassed) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "REGISTRATION_CLOSED",
          message: "Wishlist editing is closed because registration has ended.",
        },
      };
    }

    // 5. Insert or update the participant's wishlist.
    const wishlistResult = await client.query<WishlistRow>(
      `INSERT INTO public.wishlists (
         exchange_id,
         participant_id,
         gift_ideas,
         interests,
         preferences,
         things_to_avoid
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (participant_id)
       DO UPDATE SET
         gift_ideas = EXCLUDED.gift_ideas,
         interests = EXCLUDED.interests,
         preferences = EXCLUDED.preferences,
         things_to_avoid = EXCLUDED.things_to_avoid,
         updated_at = NOW()
       RETURNING
         id,
         participant_id,
         gift_ideas,
         interests,
         preferences,
         things_to_avoid,
         updated_at`,
      [
        input.exchangeId,
        participant.id,
        input.giftIdeas.map((idea) => idea.trim()),
        input.interests?.trim() || null,
        input.preferences?.trim() || null,
        input.thingsToAvoid?.trim() || null,
      ]
    );

    const row = wishlistResult.rows[0];

    if (!row) {
      throw new Error("Wishlist save returned no record.");
    }

    // 4. Mark the participant's wishlist as completed.
    await client.query(
      `UPDATE public.participants
       SET wishlist_completed = TRUE
       WHERE id = $1`,
      [participant.id]
    );

    await client.query("COMMIT");

    // 5. Return the saved wishlist.
    const wishlist: Wishlist = {
      id: row.id,
      participantId: row.participant_id,
      giftIdeas: row.gift_ideas,
      interests: row.interests,
      preferences: row.preferences,
      thingsToAvoid: row.things_to_avoid,
      updatedAt: toISOString(row.updated_at)!,
    };

    return {
      success: true,
      data: { wishlist },
    };
  } catch (error: unknown) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original error.
      }
    }

    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to save your wishlist.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "SAVE_WISHLIST_FAILED",
        message: "Unable to save your wishlist. Please try again.",
      },
    };
  } finally {
    client?.release();
  }
}
interface GetMyWishlistRow {
  id: string;
  participant_id: string;
  gift_ideas: string[];
  interests: string | null;
  preferences: string | null;
  things_to_avoid: string | null;
  updated_at: Date | string;
}

export async function getMyWishlist(
  input: GetMyWishlistInput
): Promise<BackendResponse<GetMyWishlistResult>> {
  // 1. Validate the exchange ID.
  const { exchangeId } = input;
  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      exchangeId
    )
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  try {
    // 2. Authenticate the current user.
    const user = await getCurrentUser();

    const pool = await getDbPool();

    // 3. Verify that the user is a participant.
    const participantResult = await pool.query<{ id: string }>(
      `SELECT id
       FROM public.participants
       WHERE exchange_id = $1
         AND user_id = $2`,
      [exchangeId, user.id]
    );

    const participant = participantResult.rows[0];

    if (!participant) {
      return {
        success: false,
        error: {
          code: "NOT_A_PARTICIPANT",
          message: "You must join this exchange to view your wishlist.",
        },
      };
    }

    // 4. Retrieve only this participant's wishlist.
    const result = await pool.query<GetMyWishlistRow>(
      `SELECT
         id,
         participant_id,
         gift_ideas,
         interests,
         preferences,
         things_to_avoid,
         updated_at
       FROM public.wishlists
       WHERE exchange_id = $1
         AND participant_id = $2`,
      [exchangeId, participant.id]
    );

    const row = result.rows[0];

    // 5. A participant may not have created a wishlist yet.
    if (!row) {
      return {
        success: true,
        data: {
          wishlist: null,
        },
      };
    }

    // 6. Map database fields to our shared contract.
    const wishlist: Wishlist = {
      id: row.id,
      participantId: row.participant_id,
      giftIdeas: row.gift_ideas,
      interests: row.interests,
      preferences: row.preferences,
      thingsToAvoid: row.things_to_avoid,
      updatedAt: toISOString(row.updated_at)!,
    };

    return {
      success: true,
      data: { wishlist },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to view your wishlist.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GET_WISHLIST_FAILED",
        message: "Unable to retrieve your wishlist.",
      },
    };
  }
}

interface ParticipantRow {
  id: string;
  display_name: string;
  joined_at: Date | string;
  wishlist_completed: boolean;
}

export async function getParticipants(
  input: GetParticipantsInput
): Promise<BackendResponse<GetParticipantsResult>> {
    const { exchangeId } = input;
  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exchangeId)
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  try {
    const user = await getCurrentUser();
    const pool = await getDbPool();

    // Only the exchange organizer may view the full participant roster.
    // An organizer who is also a participant retains access through organizer_id.
    const accessResult = await pool.query(
      `SELECT 1
       FROM public.exchanges
       WHERE id = $1
         AND organizer_id = $2`,
      [exchangeId, user.id]
    );

    if (accessResult.rowCount === 0) {
      return {
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Only the exchange organizer can view participants.",
        },
      };
    }

    // Return only safe participant information.
    const result = await pool.query<ParticipantRow>(
      `SELECT
         id,
         display_name,
         joined_at,
         wishlist_completed
       FROM public.participants
       WHERE exchange_id = $1
       ORDER BY joined_at ASC`,
      [exchangeId]
    );

    const participants: Participant[] = result.rows.map((row) => ({
      id: row.id,
      displayName: row.display_name,
      joinedAt: toISOString(row.joined_at)!,
      wishlistCompleted: row.wishlist_completed,
    }));

    return {
      success: true,
      data: { participants },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to view participants.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GET_PARTICIPANTS_FAILED",
        message: "Unable to retrieve participants.",
      },
    };
  }
}


// ========================================================
// OPERATION 7: GENERATE SECRET SANTA DRAW
// ========================================================

export async function generateDraw(
  input: GenerateDrawInput
): Promise<BackendResponse<GenerateDrawResult>> {
    const { exchangeId } = input;
  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exchangeId)
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  let client;

  try {
    const user = await getCurrentUser();
    const pool = await getDbPool();

    client = await pool.connect();

    await client.query("BEGIN");

    // 1. Lock the exchange and verify organizer ownership.
    const exchangeResult = await client.query<{
      organizer_id: string;
      revealed_at: Date | string | null;
    }>(
      `SELECT organizer_id, revealed_at
       FROM public.exchanges
       WHERE id = $1
       FOR UPDATE`,
      [exchangeId]
    );

    const exchange = exchangeResult.rows[0];

    if (!exchange || exchange.organizer_id !== user.id) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Only the exchange organizer can generate the draw.",
        },
      };
    }

    // 2. Never allow regeneration after reveal.
    if (exchange.revealed_at !== null) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "DRAW_ALREADY_REVEALED",
          message: "A revealed draw cannot be regenerated.",
        },
      };
    }

    // 3. Retrieve all participants.
        const participantResult = await client.query<{
      id: string;
      wishlist_completed: boolean;
    }>(
      `SELECT id, wishlist_completed
       FROM public.participants
       WHERE exchange_id = $1
       ORDER BY id
       FOR UPDATE`,
      [exchangeId]
    );

    const participants = participantResult.rows;
    const incompleteWishlistCount = participants.filter(
      (participant) => !participant.wishlist_completed
    ).length;

    if (participants.length < 3) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "INSUFFICIENT_PARTICIPANTS",
          message: "At least 3 participants are required.",
        },
      };
    }

    // 4. Check whether an earlier draw exists.
    const existingResult = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM public.assignments
       WHERE exchange_id = $1`,
      [exchangeId]
    );

    const existingCount = Number(existingResult.rows[0].count);
    const regenerated = existingCount > 0;

    // 5. Shuffle participants using Fisher-Yates.
    const shuffled = [...participants];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);

      [shuffled[i], shuffled[j]] = [
        shuffled[j],
        shuffled[i],
      ];
    }

    // 6. Build a cycle. Every participant gets a different recipient.
    const assignments = shuffled.map((giver, index) => ({
      giverId: giver.id,
      recipientId: shuffled[(index + 1) % shuffled.length].id,
    }));

    // 7. Remove previous assignments inside this transaction.
    await client.query(
      `DELETE FROM public.assignments
       WHERE exchange_id = $1`,
      [exchangeId]
    );

    // 8. Insert the new assignments.
    for (const assignment of assignments) {
      await client.query(
        `INSERT INTO public.assignments (
           exchange_id,
           giver_id,
           recipient_id
         )
         VALUES ($1, $2, $3)`,
        [
          exchangeId,
          assignment.giverId,
          assignment.recipientId,
        ]
      );
    }

    // 9. Update the exchange status.
    await client.query(
      `UPDATE public.exchanges
       SET status = 'drawn',
           updated_at = NOW()
       WHERE id = $1`,
      [exchangeId]
    );

    await client.query("COMMIT");

    return {
      success: true,
            data: {
        assignmentCount: assignments.length,
        regenerated,
        incompleteWishlistCount,
      },
    };
  } catch (error: unknown) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original error.
      }
    }

    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to generate the draw.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GENERATE_DRAW_FAILED",
        message: "Unable to generate the Secret Santa draw.",
      },
    };
  } finally {
    client?.release();
  }
}

interface RevealDrawRow {
  revealed_at: Date | string;
}

interface DrawValidationRow {
  participant_count: string;
  assignment_count: string;
  distinct_givers: string;
  distinct_recipients: string;
}

export async function revealDraw(
  input: RevealDrawInput
): Promise<BackendResponse<RevealDrawResult>> {
    const { exchangeId } = input;
  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exchangeId)
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  let client;

  try {
    const user = await getCurrentUser();
    const pool = await getDbPool();

    client = await pool.connect();
    await client.query("BEGIN");

    // 1. Lock the exchange and verify organizer ownership.
    const exchangeResult = await client.query<{
      organizer_id: string;
      status: string;
      revealed_at: Date | string | null;
    }>(
      `SELECT organizer_id, status, revealed_at
       FROM public.exchanges
       WHERE id = $1
       FOR UPDATE`,
      [exchangeId]
    );

    const exchange = exchangeResult.rows[0];

    if (!exchange || exchange.organizer_id !== user.id) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Only the organizer can reveal the draw.",
        },
      };
    }

    // 2. Prevent revealing an already revealed draw.
    if (exchange.revealed_at !== null) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "DRAW_ALREADY_REVEALED",
          message: "The draw has already been revealed.",
        },
      };
    }

    if (exchange.status !== "drawn") {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "DRAW_NOT_GENERATED",
          message: "Generate the draw before revealing it.",
        },
      };
    }

    // 3. Verify the completeness of the draw.
    const validationResult =
      await client.query<DrawValidationRow>(
        `SELECT
           (
             SELECT COUNT(*)
             FROM public.participants
             WHERE exchange_id = $1
           )::text AS participant_count,

           COUNT(*)::text AS assignment_count,

           COUNT(DISTINCT giver_id)::text AS distinct_givers,

           COUNT(DISTINCT recipient_id)::text AS distinct_recipients

         FROM public.assignments
         WHERE exchange_id = $1`,
        [exchangeId]
      );

    const counts = validationResult.rows[0];

    const participantCount = Number(counts.participant_count);
    const assignmentCount = Number(counts.assignment_count);
    const distinctGivers = Number(counts.distinct_givers);
    const distinctRecipients = Number(counts.distinct_recipients);

    if (
      participantCount < 3 ||
      assignmentCount !== participantCount ||
      distinctGivers !== participantCount ||
      distinctRecipients !== participantCount
    ) {
      await client.query("ROLLBACK");

      return {
        success: false,
        error: {
          code: "INVALID_DRAW",
          message: "The draw is incomplete or invalid and cannot be revealed.",
        },
      };
    }

    // 4. Reveal the draw.
    const revealResult = await client.query<RevealDrawRow>(
      `UPDATE public.exchanges
       SET revealed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1
         AND revealed_at IS NULL
       RETURNING revealed_at`,
      [exchangeId]
    );

    const row = revealResult.rows[0];

    if (!row) {
      throw new Error("Draw reveal returned no record.");
    }

    await client.query("COMMIT");

    return {
      success: true,
      data: {
        revealedAt: toISOString(row.revealed_at)!,
      },
    };
  } catch (error: unknown) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original error.
      }
    }

    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to reveal the draw.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "REVEAL_DRAW_FAILED",
        message: "Unable to reveal the draw. Please try again.",
      },
    };
  } finally {
    client?.release();
  }
}


// ========================================================
// OPERATION 9: GET MY SECRET SANTA RECIPIENT
// ========================================================

export async function getMyRecipient(
  input: GetMyRecipientInput
): Promise<BackendResponse<GetMyRecipientResult>> {
  const { exchangeId } = input;

  if (
    typeof exchangeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exchangeId)
  ) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exchange ID.",
      },
    };
  }

  try {
    // 1. Authenticate the current user.
    const user = await getCurrentUser();
    const pool = await getDbPool();

    // 2. Retrieve only the current user's assignment
    // and the assigned recipient's wishlist.
    // Wishlist access is permitted only after the draw is revealed.
    const result = await pool.query<{
      id: string;
      display_name: string;
      joined_at: Date | string;
      wishlist_completed: boolean;
      wishlist_id: string | null;
      gift_ideas: string[] | null;
      interests: string | null;
      preferences: string | null;
      things_to_avoid: string | null;
      wishlist_updated_at: Date | string | null;
    }>(
      `SELECT
         recipient.id,
         recipient.display_name,
         recipient.joined_at,
         recipient.wishlist_completed,
         w.id AS wishlist_id,
         w.gift_ideas,
         w.interests,
         w.preferences,
         w.things_to_avoid,
         w.updated_at AS wishlist_updated_at

       FROM public.assignments AS a

       JOIN public.exchanges AS e
         ON e.id = a.exchange_id

       JOIN public.participants AS giver
         ON giver.id = a.giver_id

       JOIN public.participants AS recipient
         ON recipient.id = a.recipient_id

       LEFT JOIN public.wishlists AS w
         ON w.participant_id = recipient.id
         AND w.exchange_id = a.exchange_id

       WHERE a.exchange_id = $1
         AND giver.user_id = $2
         AND e.revealed_at IS NOT NULL`,
      [exchangeId, user.id]
    );

    const row = result.rows[0];

    if (!row) {
      return {
        success: false,
        error: {
          code: "RECIPIENT_NOT_AVAILABLE",
          message:
            "Your recipient is not available yet. The draw may not have been revealed, or you may not be a participant.",
        },
      };
    }

    // 3. Map the assigned recipient.
    const recipient: Participant = {
      id: row.id,
      displayName: row.display_name,
      joinedAt: toISOString(row.joined_at)!,
      wishlistCompleted: row.wishlist_completed,
    };

    // 4. Map the recipient's wishlist, if one exists.
    const wishlist: Wishlist | null = row.wishlist_id
      ? {
          id: row.wishlist_id,
          participantId: recipient.id,
          giftIdeas: row.gift_ideas ?? [],
          interests: row.interests,
          preferences: row.preferences,
          thingsToAvoid: row.things_to_avoid,
          updatedAt: toISOString(row.wishlist_updated_at)!,
        }
      : null;

    return {
      success: true,
      data: {
        recipient,
        wishlist,
      },
    };
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please log in to view your recipient.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "GET_RECIPIENT_FAILED",
        message: "Unable to retrieve your recipient.",
      },
    };
  }
}
