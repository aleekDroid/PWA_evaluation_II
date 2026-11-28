-- ====================================================================
-- ESQUEMA COMPLETO Y DATOS SEMILLA PARA SUPABASE - GESTIÓN DE TICKETS
-- ====================================================================

-- 1. Habilitar extensión pgcrypto para encriptación segura de contraseñas
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Eliminar tablas y triggers previos si existen para permitir re-ejecución limpia
DROP TRIGGER IF EXISTS trg_ticket_resolved_at ON public.tickets;
DROP FUNCTION IF EXISTS public.handle_ticket_resolution();
DROP TABLE IF EXISTS public.tickets;
DROP TABLE IF EXISTS public.profiles;

-- 3. Crear tabla pública de Perfiles de Usuario (profiles)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Crear tabla pública de Tickets (tickets)
CREATE TABLE public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pendiente' CHECK (status IN ('Pendiente', 'En proceso', 'Completado')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- 5. Crear Función y Trigger para auto-calcular resolved_at al cambiar status a 'Completado'
CREATE OR REPLACE FUNCTION public.handle_ticket_resolution()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Completado' AND (OLD.status IS NULL OR OLD.status != 'Completado') THEN
    NEW.resolved_at := NOW();
  ELSIF NEW.status != 'Completado' THEN
    NEW.resolved_at := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ticket_resolved_at
BEFORE INSERT OR UPDATE ON public.tickets
FOR EACH ROW
EXECUTE FUNCTION public.handle_ticket_resolution();

-- 6. Habilitar Seguridad a Nivel de Fila (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- Políticas de Seguridad para Profiles
CREATE POLICY "Permitir lectura de perfiles a usuarios autenticados"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Permitir inserción de perfiles a nuevos usuarios"
ON public.profiles FOR INSERT
TO authenticated, anon
WITH CHECK (true);

CREATE POLICY "Permitir actualización de perfiles a administradores o propio usuario"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id OR EXISTS (
  SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
));

CREATE POLICY "Permitir eliminación de usuarios sólo a administradores"
ON public.profiles FOR DELETE
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
));

-- Políticas de Seguridad para Tickets
CREATE POLICY "Usuarios ven sus tickets o Admin ve todos"
ON public.tickets FOR SELECT
TO authenticated
USING (
  user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Usuarios autenticados crean sus tickets"
ON public.tickets FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() OR EXISTS (
  SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
));

CREATE POLICY "Admin o dueño actualiza sus tickets"
ON public.tickets FOR UPDATE
TO authenticated
USING (
  user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Admin o dueño elimina sus tickets"
ON public.tickets FOR DELETE
TO authenticated
USING (
  user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

-- ====================================================================
-- 7. DATOS DE SEMILLA (SEED DATA) E INSERCIÓN DE USUARIOS Y TICKETS
-- ====================================================================

-- Definición de UUIDs fijos para mantener consistencia de las relaciones FK
DO $$
DECLARE
  admin_id UUID := '11111111-1111-1111-1111-111111111111';
  user1_id UUID := '22222222-2222-2222-2222-222222222222';
  user2_id UUID := '33333333-3333-3333-3333-333333333333';
  enc_pass TEXT := crypt('Admin123', gen_salt('bf'));
BEGIN

  -- A. Insertar Usuarios en auth.users (Contraseñas encriptadas con bcrypt: 'Admin123')
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
  ) VALUES
  (
    admin_id, '00000000-0000-0000-0000-000000000000', 'admin@gmail.com', enc_pass, NOW(),
    '{"provider":"email","providers":["email"]}', '{"name":"Administrador Sistema"}', NOW(), NOW(), 'authenticated', 'authenticated'
  ),
  (
    user1_id, '00000000-0000-0000-0000-000000000000', 'juan.perez@gmail.com', enc_pass, NOW(),
    '{"provider":"email","providers":["email"]}', '{"name":"Juan Pérez"}', NOW(), NOW(), 'authenticated', 'authenticated'
  ),
  (
    user2_id, '00000000-0000-0000-0000-000000000000', 'maria.lopez@gmail.com', enc_pass, NOW(),
    '{"provider":"email","providers":["email"]}', '{"name":"María López"}', NOW(), NOW(), 'authenticated', 'authenticated'
  )
  ON CONFLICT (id) DO NOTHING;

  -- B. Insertar Perfiles correspondientes en public.profiles
  INSERT INTO public.profiles (id, name, email, role, created_at) VALUES
  (admin_id, 'Administrador Sistema', 'admin@gmail.com', 'admin', NOW() - INTERVAL '10 days'),
  (user1_id, 'Juan Pérez', 'juan.perez@gmail.com', 'user', NOW() - INTERVAL '7 days'),
  (user2_id, 'María López', 'maria.lopez@gmail.com', 'user', NOW() - INTERVAL '5 days')
  ON CONFLICT (id) DO NOTHING;

  -- C. Insertar Tickets de prueba en public.tickets con variados estados
  INSERT INTO public.tickets (id, user_id, user_name, subject, description, status, created_at) VALUES
  (
    'a1111111-1111-1111-1111-111111111111', user1_id, 'Juan Pérez',
    'Fallo de conexión a la impresora del piso 2',
    'La impresora multifuncional no responde al enviar trabajos desde mi equipo portátil.',
    'Pendiente', NOW() - INTERVAL '3 hours'
  ),
  (
    'a2222222-2222-2222-2222-222222222222', user2_id, 'María López',
    'Problema de acceso a la VPN corporativa desde casa',
    'Al intentar conectarme mediante el cliente VPN me indica error de certificado expirado.',
    'En proceso', NOW() - INTERVAL '1 day'
  ),
  (
    'a3333333-3333-3333-3333-333333333333', user1_id, 'Juan Pérez',
    'Actualización de licencia de software de diseño',
    'Requiero renovación de la clave de producto de la suite gráfica.',
    'Completado', NOW() - INTERVAL '4 days'
  ),
  (
    'a4444444-4444-4444-4444-444444444444', user2_id, 'María López',
    'Solicitud de monitor secundario para área contable',
    'Solicitud aprobada por gerencia para incrementar productividad en hojas de cálculo.',
    'Pendiente', NOW() - INTERVAL '2 hours'
  ),
  (
    'a5555555-5555-5555-5555-555555555555', user1_id, 'Juan Pérez',
    'Restablecimiento de contraseña de correo institucional',
    'Olvido de credencial tras periodo vacacional.',
    'Completado', NOW() - INTERVAL '6 days'
  )
  ON CONFLICT (id) DO NOTHING;

END $$;
