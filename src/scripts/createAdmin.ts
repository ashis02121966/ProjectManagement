import { supabase } from '../lib/supabase';

export const ADMIN_CREDENTIALS = {
  email: 'admin@projectai.com',
  password: 'Admin@123',
};

export async function createAdminUser() {
  try {
    console.log('Creating admin user...');

    const { data: roleData } = await supabase
      .from('roles')
      .select('id')
      .eq('name', 'admin')
      .maybeSingle();

    if (!roleData) {
      throw new Error('Admin role not found in database');
    }

    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', ADMIN_CREDENTIALS.email)
      .maybeSingle();

    if (existingProfile) {
      console.log('Admin user already exists');
      return { success: true, existed: true };
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: ADMIN_CREDENTIALS.email,
      password: ADMIN_CREDENTIALS.password,
      options: {
        data: {
          full_name: 'System Administrator',
        },
      },
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log('Admin user registered, checking for profile...');

        const { data: { user } } = await supabase.auth.signInWithPassword({
          email: ADMIN_CREDENTIALS.email,
          password: ADMIN_CREDENTIALS.password,
        });

        if (user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              email: ADMIN_CREDENTIALS.email,
              full_name: 'System Administrator',
              role_id: roleData.id,
            });

          if (profileError) {
            console.error('Error creating profile:', profileError);
          } else {
            console.log('Admin profile created/updated');
          }

          await supabase.auth.signOut();
        }

        return { success: true, existed: true };
      }
      throw authError;
    }

    if (authData.user) {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authData.user.id,
          email: ADMIN_CREDENTIALS.email,
          full_name: 'System Administrator',
          role_id: roleData.id,
        }, {
          onConflict: 'id'
        });

      if (profileError) {
        console.error('Error creating profile:', profileError);
      }

      console.log('Admin user created successfully');
      return { success: true, existed: false };
    }

    throw new Error('Failed to create admin user');
  } catch (error) {
    console.error('Error creating admin user:', error);
    return { success: false, error };
  }
}
