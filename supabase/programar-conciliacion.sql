-- Programa la conciliación de pagos cada 5 minutos desde Supabase.
-- NO es una migración: contiene un secreto. Se ejecuta a mano, una sola vez,
-- en Supabase → SQL Editor, por partes (cada bloque por separado).
--
-- Antes: Database → Extensions → activar "pg_cron" y "pg_net".
-- Antes: poner el MISMO secreto en Vercel como CRON_SECRET (Production) y redesplegar.

-- 1) Guarda el secreto en el Vault (cambia el texto por el secreto que generaste).
select vault.create_secret('PEGA_AQUI_EL_SECRETO_LARGO', 'cron_secret');

-- 2) Programa la tarea cada 5 minutos.
select cron.schedule(
  'reconcile-wompi',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://www.posadaelhojuiste.com/api/cron/reconcile',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
  $$
);

-- 3) Para comprobar que corre (después de unos 5 minutos):
--    select jobid, jobname, schedule, active from cron.job;
--    select status, return_message, start_time from cron.job_run_details order by start_time desc limit 5;
--    select status_code, left(content::text, 300) as respuesta, created from net._http_response order by created desc limit 5;

-- 4) Para apagarla:
--    select cron.unschedule('reconcile-wompi');
