
-- =========================================================
-- SANTAVERSE: CORE DATABASE SCHEMA
-- =========================================================

-- 1. EXCHANGES
CREATE TABLE public.exchanges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id TEXT NOT NULL DEFAULT auth.uid(),
    name TEXT NOT NULL,
    description TEXT,
    gift_budget NUMERIC(10,2) NOT NULL CHECK (gift_budget > 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    max_participants INTEGER NOT NULL DEFAULT 20
        CHECK (max_participants >= 3),
    exchange_date TIMESTAMPTZ,
    registration_deadline TIMESTAMPTZ,
    invitation_code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'closed', 'drawn')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX exchanges_organizer_idx
    ON public.exchanges (organizer_id);

-- 2. PARTICIPANTS
CREATE TABLE public.participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exchange_id UUID NOT NULL
        REFERENCES public.exchanges(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    display_name TEXT NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    wishlist_completed BOOLEAN NOT NULL DEFAULT false,

    UNIQUE (exchange_id, user_id),
    UNIQUE (exchange_id, id)
);

CREATE INDEX participants_exchange_idx
    ON public.participants (exchange_id);

CREATE INDEX participants_user_idx
    ON public.participants (user_id);

-- 3. WISHLISTS
CREATE TABLE public.wishlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exchange_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    gift_ideas TEXT[] NOT NULL DEFAULT '{}',
    interests TEXT,
    preferences TEXT,
    things_to_avoid TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (participant_id),

    FOREIGN KEY (exchange_id, participant_id)
        REFERENCES public.participants(exchange_id, id)
        ON DELETE CASCADE
);

CREATE INDEX wishlists_exchange_idx
    ON public.wishlists (exchange_id);

-- 4. SECRET SANTA ASSIGNMENTS
CREATE TABLE public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exchange_id UUID NOT NULL,
    giver_id UUID NOT NULL,
    recipient_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (giver_id <> recipient_id),

    UNIQUE (exchange_id, giver_id),
    UNIQUE (exchange_id, recipient_id),

    FOREIGN KEY (exchange_id, giver_id)
        REFERENCES public.participants(exchange_id, id)
        ON DELETE CASCADE,

    FOREIGN KEY (exchange_id, recipient_id)
        REFERENCES public.participants(exchange_id, id)
        ON DELETE CASCADE
);

CREATE INDEX assignments_exchange_idx
    ON public.assignments (exchange_id);

-- =========================================================
-- 5. PRIVATE SECURITY HELPERS
-- =========================================================

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- Check whether the signed-in user belongs to an exchange.
-- SECURITY DEFINER avoids recursive participant-table RLS checks.

CREATE OR REPLACE FUNCTION private.is_exchange_member(
    p_exchange_id UUID
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.exchange_id = p_exchange_id
          AND p.user_id = (SELECT auth.uid())
    );
$$;

-- Check whether the signed-in user organizes an exchange.

CREATE OR REPLACE FUNCTION private.is_exchange_organizer(
    p_exchange_id UUID
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.exchanges e
        WHERE e.id = p_exchange_id
          AND e.organizer_id = (SELECT auth.uid())
    );
$$;

REVOKE ALL ON FUNCTION
    private.is_exchange_member(UUID) FROM PUBLIC;

REVOKE ALL ON FUNCTION
    private.is_exchange_organizer(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION
    private.is_exchange_member(UUID) TO authenticated;

GRANT EXECUTE ON FUNCTION
    private.is_exchange_organizer(UUID) TO authenticated;

-- =========================================================
-- 6. ENABLE ROW-LEVEL SECURITY
-- =========================================================

ALTER TABLE public.exchanges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- 7. EXCHANGE POLICIES
-- =========================================================

GRANT SELECT, INSERT, UPDATE
ON public.exchanges TO authenticated;

CREATE POLICY exchanges_select_members
ON public.exchanges
FOR SELECT TO authenticated
USING (
    organizer_id = (SELECT auth.uid())
    OR private.is_exchange_member(id)
);

CREATE POLICY exchanges_insert_organizer
ON public.exchanges
FOR INSERT TO authenticated
WITH CHECK (
    organizer_id = (SELECT auth.uid())
);

CREATE POLICY exchanges_update_organizer
ON public.exchanges
FOR UPDATE TO authenticated
USING (
    organizer_id = (SELECT auth.uid())
)
WITH CHECK (
    organizer_id = (SELECT auth.uid())
);

-- =========================================================
-- 8. PARTICIPANT POLICIES
-- =========================================================

-- Participants can see the roster of exchanges they belong to.
-- Organizers can also see their exchange roster.
-- Joining/removing participants is reserved for trusted backend logic.

GRANT SELECT ON public.participants TO authenticated;

CREATE POLICY participants_select_exchange_members
ON public.participants
FOR SELECT TO authenticated
USING (
    private.is_exchange_member(exchange_id)
    OR private.is_exchange_organizer(exchange_id)
);

-- =========================================================
-- 9. WISHLIST POLICIES
-- =========================================================

-- Wishlist contents are private to their owner.
-- Organizers will receive completion status through trusted
-- backend logic rather than unrestricted wishlist access.

GRANT SELECT, INSERT, UPDATE
ON public.wishlists TO authenticated;

CREATE POLICY wishlists_select_own
ON public.wishlists
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY wishlists_insert_own
ON public.wishlists
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.user_id = (SELECT auth.uid())
          AND p.exchange_id = exchange_id
    )
);

CREATE POLICY wishlists_update_own
ON public.wishlists
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.user_id = (SELECT auth.uid())
          AND p.exchange_id = exchange_id
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.user_id = (SELECT auth.uid())
          AND p.exchange_id = exchange_id
    )
);

-- =========================================================
-- 10. ASSIGNMENT POLICIES
-- =========================================================

-- Participants can read only assignments where they are the giver.
-- No browser-side INSERT, UPDATE or DELETE permissions.
-- Trusted backend matching logic will create assignments.

GRANT SELECT ON public.assignments TO authenticated;

CREATE POLICY assignments_select_own
ON public.assignments
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = giver_id
          AND p.user_id = (SELECT auth.uid())
    )
);
