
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
    revealed_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT exchanges_registration_deadline_check
        CHECK (
            registration_deadline IS NULL
            OR exchange_date IS NULL
            OR registration_deadline <= exchange_date
        ),

    CONSTRAINT exchanges_revealed_requires_drawn
        CHECK (
            revealed_at IS NULL OR status = 'drawn'
        )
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
-- =========================================================
-- PROTECT DRAW AND REVEAL LIFECYCLE
-- =========================================================

-- Once a draw is generated, status cannot be reset.
-- Once revealed_at is set, it can never be changed or cleared.

CREATE OR REPLACE FUNCTION private.protect_exchange_draw_state()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_participant_count BIGINT;
    v_assignment_count BIGINT;
BEGIN
    IF OLD.revealed_at IS NOT NULL
       AND NEW.revealed_at IS DISTINCT FROM OLD.revealed_at THEN
        RAISE EXCEPTION
            'The reveal timestamp cannot be changed once set.'
            USING ERRCODE = '23514';
    END IF;

    IF OLD.status = 'drawn'
       AND NEW.status <> 'drawn' THEN
        RAISE EXCEPTION
            'A generated draw cannot be reset.'
            USING ERRCODE = '23514';
    END IF;

    -- Defense in depth: never allow reveal unless every participant
    -- has exactly one giver assignment and one recipient assignment.
    -- Unique constraints and foreign keys on assignments enforce the
    -- one-to-one mapping once assignment_count equals participant_count.
    IF OLD.revealed_at IS NULL AND NEW.revealed_at IS NOT NULL THEN
        SELECT COUNT(*)
          INTO v_participant_count
          FROM public.participants AS p
         WHERE p.exchange_id = NEW.id;

        SELECT COUNT(*)
          INTO v_assignment_count
          FROM public.assignments AS a
         WHERE a.exchange_id = NEW.id;

        IF v_participant_count < 3
           OR v_assignment_count <> v_participant_count THEN
            RAISE EXCEPTION
                'Cannot reveal: the draw does not contain one complete assignment per participant.'
                USING ERRCODE = '23514';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER exchanges_protect_draw_state
BEFORE UPDATE OF revealed_at, status
ON public.exchanges
FOR EACH ROW
EXECUTE FUNCTION private.protect_exchange_draw_state();


-- Prevent assignment insertion, modification or deletion
-- after the exchange has been revealed.

CREATE OR REPLACE FUNCTION private.prevent_assignment_changes_after_reveal()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF TG_OP <> 'INSERT' THEN
        IF EXISTS (
            SELECT 1
            FROM public.exchanges e
            WHERE e.id = OLD.exchange_id
              AND e.revealed_at IS NOT NULL
        ) THEN
            RAISE EXCEPTION
                'Assignments cannot be changed after reveal.'
                USING ERRCODE = '23514';
        END IF;
    END IF;

    IF TG_OP <> 'DELETE' THEN
        IF EXISTS (
            SELECT 1
            FROM public.exchanges e
            WHERE e.id = NEW.exchange_id
              AND e.revealed_at IS NOT NULL
        ) THEN
            RAISE EXCEPTION
                'Assignments cannot be changed after reveal.'
                USING ERRCODE = '23514';
        END IF;
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER assignments_protect_revealed_draw
BEFORE INSERT OR UPDATE OR DELETE
ON public.assignments
FOR EACH ROW
EXECUTE FUNCTION private.prevent_assignment_changes_after_reveal();

REVOKE ALL ON FUNCTION
    private.protect_exchange_draw_state() FROM PUBLIC;

REVOKE ALL ON FUNCTION
    private.prevent_assignment_changes_after_reveal() FROM PUBLIC;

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

-- Check participant ownership without exposing or accepting a user ID.
-- SECURITY DEFINER allows this check despite column-level restrictions
-- on participants.user_id.

CREATE OR REPLACE FUNCTION private.is_current_user_participant(
    p_participant_id UUID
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
        WHERE p.id = p_participant_id
          AND p.user_id = (SELECT auth.uid())
    );
$$;

REVOKE ALL ON FUNCTION
    private.is_current_user_participant(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION
    private.is_exchange_member(UUID) TO authenticated;

GRANT EXECUTE ON FUNCTION
    private.is_exchange_organizer(UUID) TO authenticated;

GRANT EXECUTE ON FUNCTION
    private.is_current_user_participant(UUID) TO authenticated;

-- Verify that each SECURITY DEFINER helper owner can read the
-- underlying table(s). The migration creator owns these functions;
-- this check fails the migration if the required access is absent.
DO $$
DECLARE
    v_owner OID;
    v_table_owner OID;
    v_force_rls BOOLEAN;
    v_role_bypass_rls BOOLEAN;
    v_role_super BOOLEAN;
BEGIN
    -- is_exchange_member(): reads public.participants.
    SELECT p.proowner, c.relowner, c.relforcerowsecurity,
           r.rolbypassrls, r.rolsuper
      INTO v_owner, v_table_owner, v_force_rls,
           v_role_bypass_rls, v_role_super
      FROM pg_catalog.pg_proc AS p
      JOIN pg_catalog.pg_class AS c
        ON c.oid = 'public.participants'::regclass
      JOIN pg_catalog.pg_roles AS r
        ON r.oid = p.proowner
     WHERE p.oid = 'private.is_exchange_member(uuid)'::regprocedure;

    IF v_owner IS NULL
       OR NOT pg_catalog.has_table_privilege(
           v_owner, 'public.participants', 'SELECT'
       )
       OR NOT (
           v_role_super
           OR v_role_bypass_rls
           OR (v_owner = v_table_owner AND NOT v_force_rls)
       ) THEN
        RAISE EXCEPTION
            'Owner of private.is_exchange_member(uuid) cannot bypass RLS on public.participants.';
    END IF;

    -- is_exchange_organizer(): reads public.exchanges.
    SELECT p.proowner, c.relowner, c.relforcerowsecurity,
           r.rolbypassrls, r.rolsuper
      INTO v_owner, v_table_owner, v_force_rls,
           v_role_bypass_rls, v_role_super
      FROM pg_catalog.pg_proc AS p
      JOIN pg_catalog.pg_class AS c
        ON c.oid = 'public.exchanges'::regclass
      JOIN pg_catalog.pg_roles AS r
        ON r.oid = p.proowner
     WHERE p.oid = 'private.is_exchange_organizer(uuid)'::regprocedure;

    IF v_owner IS NULL
       OR NOT pg_catalog.has_table_privilege(
           v_owner, 'public.exchanges', 'SELECT'
       )
       OR NOT (
           v_role_super
           OR v_role_bypass_rls
           OR (v_owner = v_table_owner AND NOT v_force_rls)
       ) THEN
        RAISE EXCEPTION
            'Owner of private.is_exchange_organizer(uuid) cannot bypass RLS on public.exchanges.';
    END IF;

    -- is_current_user_participant(): reads public.participants.
    SELECT p.proowner, c.relowner, c.relforcerowsecurity,
           r.rolbypassrls, r.rolsuper
      INTO v_owner, v_table_owner, v_force_rls,
           v_role_bypass_rls, v_role_super
      FROM pg_catalog.pg_proc AS p
      JOIN pg_catalog.pg_class AS c
        ON c.oid = 'public.participants'::regclass
      JOIN pg_catalog.pg_roles AS r
        ON r.oid = p.proowner
     WHERE p.oid = 'private.is_current_user_participant(uuid)'::regprocedure;

    IF v_owner IS NULL
       OR NOT pg_catalog.has_table_privilege(
           v_owner, 'public.participants', 'SELECT'
       )
       OR NOT (
           v_role_super
           OR v_role_bypass_rls
           OR (v_owner = v_table_owner AND NOT v_force_rls)
       ) THEN
        RAISE EXCEPTION
            'Owner of private.is_current_user_participant(uuid) cannot bypass RLS on public.participants.';
    END IF;
END;
$$;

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

-- Remove any table-level SELECT privilege before granting safe columns.
REVOKE SELECT ON public.exchanges FROM authenticated;

GRANT SELECT (
    id,
    name,
    description,
    gift_budget,
    currency,
    max_participants,
    exchange_date,
    registration_deadline,
    status,
    revealed_at,
    created_at,
    updated_at
)
ON public.exchanges TO authenticated;

CREATE POLICY exchanges_select_members
ON public.exchanges
FOR SELECT TO authenticated
USING (
    private.is_exchange_organizer(id)
    OR private.is_exchange_member(id)
);

-- Exchange creation and updates are performed only by trusted
-- server-side backend operations. No browser INSERT/UPDATE/DELETE
-- grants or corresponding write policies are provided.

-- =========================================================
-- 8. PARTICIPANT POLICIES
-- =========================================================

-- Participants can see the roster of exchanges they belong to.
-- Organizers can also see their exchange roster.
-- Joining/removing participants is reserved for trusted backend logic.

GRANT SELECT (
    id,
    exchange_id,
    display_name,
    joined_at,
    wishlist_completed
)
ON public.participants TO authenticated;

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
    private.is_current_user_participant(participant_id)
);

CREATE POLICY wishlists_insert_own
ON public.wishlists
FOR INSERT TO authenticated
WITH CHECK (
    private.is_current_user_participant(participant_id)
    AND EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.exchange_id = wishlists.exchange_id
    )
);

CREATE POLICY wishlists_update_own
ON public.wishlists
FOR UPDATE TO authenticated
USING (
    private.is_current_user_participant(participant_id)
    AND EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.exchange_id = wishlists.exchange_id
    )
)
WITH CHECK (
    private.is_current_user_participant(participant_id)
    AND EXISTS (
        SELECT 1
        FROM public.participants p
        WHERE p.id = participant_id
          AND p.exchange_id = wishlists.exchange_id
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
    private.is_current_user_participant(giver_id)
    AND EXISTS (
        SELECT 1
        FROM public.exchanges e
        WHERE e.id = exchange_id
          AND e.revealed_at IS NOT NULL
    )
);
