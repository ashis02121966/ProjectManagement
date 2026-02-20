import { supabase } from '../lib/supabase';

export const TEST_USERS = [
  {
    email: 'admin@projectai.com',
    password: 'admin123',
    full_name: 'Admin User',
    role: 'admin',
  },
  {
    email: 'pm@projectai.com',
    password: 'pm123',
    full_name: 'Project Manager',
    role: 'project_manager',
  },
  {
    email: 'task.owner@projectai.com',
    password: 'task123',
    full_name: 'Task Owner',
    role: 'task_owner',
  },
  {
    email: 'vendor@projectai.com',
    password: 'vendor123',
    full_name: 'Vendor User',
    role: 'vendor',
  },
];

async function getRoleId(roleName: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('roles')
    .select('id')
    .eq('name', roleName)
    .maybeSingle();

  if (error) {
    console.error(`Error getting role ${roleName}:`, error);
    return null;
  }

  return data?.id || null;
}

export async function setupMockData() {
  console.log('Starting mock data setup...');

  try {
    const userIds: Record<string, string> = {};

    for (const user of TEST_USERS) {
      console.log(`Creating user: ${user.email}`);

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: {
          data: {
            full_name: user.full_name,
          },
        },
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          console.log(`User ${user.email} already exists, fetching profile...`);
          const { data: existingProfile } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', user.email)
            .maybeSingle();

          if (existingProfile) {
            userIds[user.role] = existingProfile.id;
          }
          continue;
        }
        console.error(`Error creating user ${user.email}:`, authError);
        continue;
      }

      if (authData.user) {
        userIds[user.role] = authData.user.id;

        const roleId = await getRoleId(user.role);

        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: authData.user.id,
            email: user.email,
            full_name: user.full_name,
            role_id: roleId,
          });

        if (profileError) {
          console.error(`Error creating profile for ${user.email}:`, profileError);
        } else {
          console.log(`✓ Created profile for ${user.email}`);
        }
      }
    }

    console.log('Inserting vendors...');
    const { data: vendorData, error: vendorError } = await supabase
      .from('vendors')
      .upsert([
        {
          id: '11111111-1111-1111-1111-111111111111',
          name: 'BuildTech Solutions',
          contact_person: 'John Smith',
          email: 'john@buildtech.com',
          phone: '+1-555-0101',
          address: '123 Construction Ave, NY',
          status: 'active',
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          name: 'Infrastructure Masters',
          contact_person: 'Sarah Johnson',
          email: 'sarah@inframaster.com',
          phone: '+1-555-0102',
          address: '456 Engineering Blvd, CA',
          status: 'active',
        },
        {
          id: '33333333-3333-3333-3333-333333333333',
          name: 'Global Contractors Inc',
          contact_person: 'Mike Chen',
          email: 'mike@globalcontractors.com',
          phone: '+1-555-0103',
          address: '789 Project Lane, TX',
          status: 'active',
        },
      ], { onConflict: 'id' })
      .select();

    if (vendorError) {
      console.error('Error creating vendors:', vendorError);
    } else {
      console.log(`✓ Created ${vendorData?.length || 0} vendors`);
    }

    if (userIds.project_manager) {
      console.log('Inserting projects...');
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .upsert([
          {
            id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
            name: 'Downtown Office Complex',
            description: 'Construction of a modern 20-story office building in the downtown area',
            project_code: 'PROJ-2024-001',
            status: 'active',
            start_date: '2024-01-15',
            end_date: '2024-12-31',
            budget: 5000000,
            actual_cost: 2100000,
            currency: 'USD',
            owner_id: userIds.project_manager,
            progress_percentage: 42,
            kickoff_meeting_date: '2024-01-10T09:00:00',
            kickoff_meeting_notes: 'Initial kickoff with all stakeholders. Discussed timeline and resource allocation.',
          },
          {
            id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
            name: 'Highway Bridge Renovation',
            description: 'Complete renovation of the North Bridge connecting the city districts',
            project_code: 'PROJ-2024-002',
            status: 'active',
            start_date: '2024-02-01',
            end_date: '2024-10-30',
            budget: 3500000,
            actual_cost: 1800000,
            currency: 'USD',
            owner_id: userIds.project_manager,
            progress_percentage: 51,
            kickoff_meeting_date: '2024-01-28T10:00:00',
            kickoff_meeting_notes: 'Safety protocols established. Environmental impact assessment completed.',
          },
          {
            id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
            name: 'Smart City Infrastructure',
            description: 'IoT sensors and smart traffic management system implementation',
            project_code: 'PROJ-2024-003',
            status: 'planning',
            start_date: '2024-03-01',
            end_date: '2025-02-28',
            budget: 8000000,
            actual_cost: 0,
            currency: 'USD',
            owner_id: userIds.project_manager,
            progress_percentage: 0,
            kickoff_meeting_date: '2024-02-25T14:00:00',
            kickoff_meeting_notes: 'Technology partners identified. Pilot zones selected.',
          },
          {
            id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
            name: 'Residential Complex Phase 1',
            description: 'Construction of 150 residential units with amenities',
            project_code: 'PROJ-2024-004',
            status: 'completed',
            start_date: '2023-06-01',
            end_date: '2024-01-31',
            budget: 4200000,
            actual_cost: 4050000,
            currency: 'USD',
            owner_id: userIds.project_manager,
            progress_percentage: 100,
            kickoff_meeting_date: '2023-05-20T11:00:00',
            kickoff_meeting_notes: 'Zoning approvals obtained. Construction permits secured.',
          },
        ], { onConflict: 'id' })
        .select();

      if (projectError) {
        console.error('Error creating projects:', projectError);
      } else {
        console.log(`✓ Created ${projectData?.length || 0} projects`);

        if (projectData && userIds.task_owner) {
          console.log('Inserting tasks...');
          const { data: taskData, error: taskError } = await supabase
            .from('tasks')
            .upsert([
              {
                id: 't1111111-1111-1111-1111-111111111111',
                project_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
                name: 'Foundation Excavation',
                description: 'Excavate and prepare foundation for the main structure',
                task_code: 'TASK-001',
                status: 'completed',
                priority: 'high',
                start_date: '2024-01-15',
                end_date: '2024-02-28',
                original_duration: 45,
                actual_duration: 43,
                estimated_cost: 250000,
                actual_cost: 245000,
                completion_percentage: 100,
                owner_id: userIds.task_owner,
                vendor_id: '11111111-1111-1111-1111-111111111111',
              },
              {
                id: 't2222222-2222-2222-2222-222222222222',
                project_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
                name: 'Structural Steel Installation',
                description: 'Install main structural steel framework for floors 1-10',
                task_code: 'TASK-002',
                status: 'in_progress',
                priority: 'critical',
                start_date: '2024-03-01',
                end_date: '2024-06-30',
                original_duration: 120,
                estimated_cost: 800000,
                actual_cost: 350000,
                completion_percentage: 45,
                owner_id: userIds.task_owner,
                vendor_id: '11111111-1111-1111-1111-111111111111',
              },
              {
                id: 't3333333-3333-3333-3333-333333333333',
                project_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
                name: 'HVAC System Installation',
                description: 'Install heating, ventilation, and air conditioning systems',
                task_code: 'TASK-003',
                status: 'not_started',
                priority: 'medium',
                start_date: '2024-07-01',
                end_date: '2024-09-30',
                original_duration: 90,
                estimated_cost: 450000,
                actual_cost: 0,
                completion_percentage: 0,
                owner_id: userIds.task_owner,
                vendor_id: '22222222-2222-2222-2222-222222222222',
              },
              {
                id: 't4444444-4444-4444-4444-444444444444',
                project_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
                name: 'Interior Finishing',
                description: 'Complete interior walls, flooring, and finishing work',
                task_code: 'TASK-004',
                status: 'not_started',
                priority: 'medium',
                start_date: '2024-10-01',
                end_date: '2024-12-15',
                original_duration: 75,
                estimated_cost: 600000,
                actual_cost: 0,
                completion_percentage: 0,
                owner_id: userIds.project_manager,
                vendor_id: '33333333-3333-3333-3333-333333333333',
              },
              {
                id: 't5555555-5555-5555-5555-555555555555',
                project_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
                name: 'Bridge Inspection & Assessment',
                description: 'Complete structural assessment and safety inspection',
                task_code: 'TASK-005',
                status: 'completed',
                priority: 'critical',
                start_date: '2024-02-01',
                end_date: '2024-02-28',
                original_duration: 28,
                actual_duration: 26,
                estimated_cost: 150000,
                actual_cost: 148000,
                completion_percentage: 100,
                owner_id: userIds.task_owner,
                vendor_id: '22222222-2222-2222-2222-222222222222',
              },
              {
                id: 't6666666-6666-6666-6666-666666666666',
                project_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
                name: 'Demolition of Old Structure',
                description: 'Safely demolish damaged sections of the bridge',
                task_code: 'TASK-006',
                status: 'completed',
                priority: 'high',
                start_date: '2024-03-01',
                end_date: '2024-04-15',
                original_duration: 45,
                actual_duration: 47,
                estimated_cost: 300000,
                actual_cost: 315000,
                completion_percentage: 100,
                owner_id: userIds.task_owner,
                vendor_id: '11111111-1111-1111-1111-111111111111',
              },
              {
                id: 't7777777-7777-7777-7777-777777777777',
                project_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
                name: 'New Bridge Deck Construction',
                description: 'Construct new reinforced concrete bridge deck',
                task_code: 'TASK-007',
                status: 'in_progress',
                priority: 'critical',
                start_date: '2024-04-16',
                end_date: '2024-08-30',
                original_duration: 135,
                estimated_cost: 1200000,
                actual_cost: 650000,
                completion_percentage: 55,
                owner_id: userIds.project_manager,
                vendor_id: '11111111-1111-1111-1111-111111111111',
              },
              {
                id: 't8888888-8888-8888-8888-888888888888',
                project_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
                name: 'Safety Barriers & Lighting',
                description: 'Install safety barriers and LED lighting system',
                task_code: 'TASK-008',
                status: 'not_started',
                priority: 'high',
                start_date: '2024-09-01',
                end_date: '2024-10-15',
                original_duration: 45,
                estimated_cost: 200000,
                actual_cost: 0,
                completion_percentage: 0,
                owner_id: userIds.task_owner,
                vendor_id: '22222222-2222-2222-2222-222222222222',
              },
            ], { onConflict: 'id' })
            .select();

          if (taskError) {
            console.error('Error creating tasks:', taskError);
          } else {
            console.log(`✓ Created ${taskData?.length || 0} tasks`);

            console.log('Inserting task dependencies...');
            const { error: depError } = await supabase
              .from('task_dependencies')
              .upsert([
                {
                  task_id: 't2222222-2222-2222-2222-222222222222',
                  predecessor_id: 't1111111-1111-1111-1111-111111111111',
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
                {
                  task_id: 't3333333-3333-3333-3333-333333333333',
                  predecessor_id: 't2222222-2222-2222-2222-222222222222',
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
                {
                  task_id: 't4444444-4444-4444-4444-444444444444',
                  predecessor_id: 't3333333-3333-3333-3333-333333333333',
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
                {
                  task_id: 't6666666-6666-6666-6666-666666666666',
                  predecessor_id: 't5555555-5555-5555-5555-555555555555',
                  dependency_type: 'finish_to_start',
                  lag_days: 1,
                },
                {
                  task_id: 't7777777-7777-7777-7777-777777777777',
                  predecessor_id: 't6666666-6666-6666-6666-666666666666',
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
                {
                  task_id: 't8888888-8888-8888-8888-888888888888',
                  predecessor_id: 't7777777-7777-7777-7777-777777777777',
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
              ]);

            if (depError) {
              console.error('Error creating dependencies:', depError);
            } else {
              console.log('✓ Created task dependencies');
            }
          }

          console.log('Inserting task templates...');
          const { error: templateError } = await supabase
            .from('task_templates')
            .upsert([
              {
                id: 'template1-1111-1111-1111-111111111111',
                name: 'Standard Construction Project',
                description: 'Basic construction project template with common tasks',
                tasks_data: [
                  {
                    name: 'Site Preparation',
                    description: 'Clear and prepare construction site',
                    duration: 14,
                    estimated_cost: 50000,
                    priority: 'high',
                    dependencies: [],
                  },
                  {
                    name: 'Foundation Work',
                    description: 'Excavation and foundation construction',
                    duration: 30,
                    estimated_cost: 200000,
                    priority: 'critical',
                    dependencies: [0],
                  },
                  {
                    name: 'Structural Work',
                    description: 'Main structure construction',
                    duration: 90,
                    estimated_cost: 500000,
                    priority: 'critical',
                    dependencies: [1],
                  },
                  {
                    name: 'MEP Installation',
                    description: 'Mechanical, Electrical, Plumbing',
                    duration: 60,
                    estimated_cost: 300000,
                    priority: 'high',
                    dependencies: [2],
                  },
                  {
                    name: 'Finishing Work',
                    description: 'Interior and exterior finishing',
                    duration: 45,
                    estimated_cost: 250000,
                    priority: 'medium',
                    dependencies: [3],
                  },
                ],
                created_by: userIds.project_manager,
              },
              {
                id: 'template2-2222-2222-2222-222222222222',
                name: 'Infrastructure Renovation',
                description: 'Template for infrastructure upgrade projects',
                tasks_data: [
                  {
                    name: 'Assessment & Planning',
                    description: 'Detailed site assessment and planning',
                    duration: 21,
                    estimated_cost: 75000,
                    priority: 'critical',
                    dependencies: [],
                  },
                  {
                    name: 'Demolition',
                    description: 'Remove old infrastructure',
                    duration: 30,
                    estimated_cost: 150000,
                    priority: 'high',
                    dependencies: [0],
                  },
                  {
                    name: 'New Construction',
                    description: 'Build new infrastructure',
                    duration: 120,
                    estimated_cost: 800000,
                    priority: 'critical',
                    dependencies: [1],
                  },
                  {
                    name: 'Testing & Commissioning',
                    description: 'Test and commission new systems',
                    duration: 14,
                    estimated_cost: 50000,
                    priority: 'high',
                    dependencies: [2],
                  },
                ],
                created_by: userIds.project_manager,
              },
            ], { onConflict: 'id' });

          if (templateError) {
            console.error('Error creating templates:', templateError);
          } else {
            console.log('✓ Created task templates');
          }

          console.log('Inserting notifications...');
          const { error: notifError } = await supabase
            .from('notifications')
            .insert([
              {
                user_id: userIds.project_manager,
                title: 'Task Completed',
                message: 'Foundation Excavation task has been completed successfully.',
                type: 'task_completed',
                is_read: false,
              },
              {
                user_id: userIds.project_manager,
                title: 'Deadline Approaching',
                message: 'Structural Steel Installation is due in 3 days.',
                type: 'deadline_approaching',
                is_read: false,
              },
              {
                user_id: userIds.task_owner,
                title: 'Task Assigned',
                message: 'You have been assigned to HVAC System Installation task.',
                type: 'general',
                is_read: true,
              },
            ]);

          if (notifError) {
            console.error('Error creating notifications:', notifError);
          } else {
            console.log('✓ Created notifications');
          }
        }
      }
    }

    console.log('✅ Mock data setup completed successfully!');
    return { success: true, userIds };
  } catch (error) {
    console.error('❌ Error setting up mock data:', error);
    throw error;
  }
}
