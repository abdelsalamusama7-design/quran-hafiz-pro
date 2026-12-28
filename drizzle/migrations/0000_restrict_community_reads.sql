DROP POLICY IF EXISTS "Anyone can view circle members" ON public.circle_members;
CREATE POLICY "Own membership or circle owner can view members"
ON public.circle_members FOR SELECT TO authenticated
USING (
  user_id = (select auth.uid())
  OR circle_id IN (SELECT mc.id FROM public.memorization_circles mc WHERE mc.created_by = (select auth.uid()))
);

DROP POLICY IF EXISTS "Anyone can view participants" ON public.challenge_participants;
CREATE POLICY "Own participation or challenge owner can view participants"
ON public.challenge_participants FOR SELECT TO authenticated
USING (
  user_id = (select auth.uid())
  OR challenge_id IN (SELECT c.id FROM public.challenges c WHERE c.created_by = (select auth.uid()))
);

DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
CREATE POLICY "Own profile or circle owner can view profiles"
ON public.profiles FOR SELECT TO authenticated
USING (
  user_id = (select auth.uid())
  OR user_id IN (
    SELECT cm.user_id FROM public.circle_members cm
    WHERE cm.circle_id IN (SELECT mc.id FROM public.memorization_circles mc WHERE mc.created_by = (select auth.uid()))
  )
);

CREATE INDEX IF NOT EXISTS circle_members_circle_id_idx ON public.circle_members (circle_id);
CREATE INDEX IF NOT EXISTS circle_members_user_id_idx ON public.circle_members (user_id);
CREATE INDEX IF NOT EXISTS challenge_participants_challenge_id_idx ON public.challenge_participants (challenge_id);
CREATE INDEX IF NOT EXISTS challenge_participants_user_id_idx ON public.challenge_participants (user_id);
CREATE INDEX IF NOT EXISTS memorization_circles_created_by_idx ON public.memorization_circles (created_by);
CREATE INDEX IF NOT EXISTS challenges_created_by_idx ON public.challenges (created_by);

CREATE OR REPLACE FUNCTION public.get_leaderboard()
RETURNS TABLE (id uuid, display_name text, total_points integer, verses_memorized integer, streak_days integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT p.id, p.display_name, p.total_points, p.verses_memorized, p.streak_days
  FROM public.profiles p
  WHERE auth.uid() IS NOT NULL
  ORDER BY p.total_points DESC, p.id
  LIMIT 50
$$;

CREATE OR REPLACE FUNCTION public.get_circle_member_counts()
RETURNS TABLE (circle_id uuid, member_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT cm.circle_id, count(*)
  FROM public.circle_members cm
  WHERE auth.uid() IS NOT NULL
  GROUP BY cm.circle_id
$$;

CREATE OR REPLACE FUNCTION public.get_challenge_participant_counts()
RETURNS TABLE (challenge_id uuid, participant_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT cp.challenge_id, count(*)
  FROM public.challenge_participants cp
  WHERE auth.uid() IS NOT NULL
  GROUP BY cp.challenge_id
$$;

REVOKE EXECUTE ON FUNCTION public.get_leaderboard() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_circle_member_counts() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_challenge_participant_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_leaderboard() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_circle_member_counts() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_challenge_participant_counts() TO authenticated, service_role;