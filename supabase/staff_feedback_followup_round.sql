-- Separate the additional staff response from the original thesis responses.
-- The foreign key binds the round to the private single-use invitation.
alter table thesis_survey_private.invites
  add column survey_round text not null default 'original'
  check (survey_round in ('original', 'followup'));
alter table thesis_survey_private.invites
  add constraint thesis_invites_code_round_unique unique (code, survey_round);
alter table public.thesis_staff_feedback
  add column survey_round text not null default 'original'
  check (survey_round in ('original', 'followup'));
alter table public.thesis_staff_feedback
  add constraint thesis_feedback_invite_round_fkey
  foreign key (invite_code, survey_round)
  references thesis_survey_private.invites (code, survey_round);
grant insert (survey_round) on public.thesis_staff_feedback to anon, authenticated;
grant select (survey_round) on public.thesis_staff_feedback to authenticated;
-- Existing RLS policies and original one-time invite primary key remain unchanged.
notify pgrst, 'reload schema';
