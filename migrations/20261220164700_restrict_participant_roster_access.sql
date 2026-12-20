-- Restrict participant roster reads to organizers, each participant's own row,
-- and the current user's assigned recipient after the draw has been revealed.
-- This migration changes access policies only; it does not modify existing QA data.

DROP POLICY IF EXISTS participants_select_exchange_members
    ON public.participants;

CREATE POLICY participants_select_organizer_self_or_recipient
ON public.participants
FOR SELECT TO authenticated
USING (
    private.is_exchange_organizer(exchange_id)
    OR private.is_current_user_participant(id)
    OR EXISTS (
        SELECT 1
        FROM public.assignments AS a
        JOIN public.exchanges AS e
          ON e.id = a.exchange_id
        WHERE a.exchange_id = participants.exchange_id
          AND a.recipient_id = participants.id
          AND private.is_current_user_participant(a.giver_id)
          AND e.revealed_at IS NOT NULL
    )
);
