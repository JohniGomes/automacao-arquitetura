-- Plano anual (cobrado uma vez por ano, só Pix): os créditos do mês entram aos poucos, não tudo de uma vez.
-- Cole no SQL Editor do Supabase e execute (pode repetir sem problema).

alter table public.users add column if not exists plan_cycle text;                  -- mensal (padrão) | anual
alter table public.users add column if not exists plan_proximo_credito timestamptz; -- plano anual: data do próximo crédito mensal
