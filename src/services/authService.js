import { supabase } from './supabase';
import { saveCachedProfile, getCachedProfile } from './idbService';

export const validatePassword = (password) => {
  if (!password || password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'La contraseña debe contener al menos una letra mayúscula.';
  }
  return null;
};

export const registerUser = async (name, email, password, confirmPassword) => {
  if (password !== confirmPassword) {
    throw new Error('Las contraseñas no coinciden.');
  }

  const passError = validatePassword(password);
  if (passError) {
    throw new Error(passError);
  }

  // 1. Crear usuario en Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name }
    }
  });

  if (authError) {
    throw new Error(authError.message || 'Error al registrar el usuario.');
  }

  const userId = authData.user?.id;
  if (!userId) {
    throw new Error('No se pudo obtener el ID del usuario creado.');
  }

  // 2. Crear perfil en la tabla de perfiles (Rol predeterminado: user)
  const newProfile = {
    id: userId,
    name,
    email,
    role: 'user'
  };

  const { error: profileError } = await supabase
    .from('profiles')
    .upsert(newProfile);

  if (profileError) {
    console.warn('Aviso al insertar perfil:', profileError.message);
  }

  await saveCachedProfile(newProfile);

  return { user: authData.user, profile: newProfile };
};

export const loginUser = async (email, password) => {
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (authError) {
    throw new Error('Credenciales inválidas. Verifica tu correo y contraseña.');
  }

  const userId = authData.user.id;

  // Obtener perfil detallado
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  const userProfile = profile || {
    id: userId,
    name: authData.user.user_metadata?.name || email.split('@')[0],
    email: email,
    role: 'user'
  };

  await saveCachedProfile(userProfile);

  return { user: authData.user, profile: userProfile };
};

export const getCurrentSession = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      const userProfile = profile || {
        id: session.user.id,
        name: session.user.user_metadata?.name || session.user.email.split('@')[0],
        email: session.user.email,
        role: 'user'
      };

      await saveCachedProfile(userProfile);
      return { user: session.user, profile: userProfile };
    }
  } catch (err) {
    console.warn('Error al verificar sesión remota, intentando datos locales:', err);
  }

  // Fallback para offline
  const cached = await getCachedProfile();
  if (cached) {
    return { user: { id: cached.id, email: cached.email }, profile: cached };
  }

  return null;
};

export const logoutUser = async () => {
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn('Signout offline:', err);
  }
};

export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
};

export const updateUserRole = async (userId, newRole) => {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const deleteUserProfile = async (userId) => {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', userId);

  if (error) throw new Error(error.message);
};
