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

export async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    const roles = await supabase.from('roles').select('*');
    const roleMap: Record<string, string> = {};
    roles.data?.forEach((role) => {
      roleMap[role.name] = role.id;
    });

    for (const user of TEST_USERS) {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: {
          data: {
            full_name: user.full_name,
          },
        },
      });

      if (authError && !authError.message.includes('already registered')) {
        console.error(`Error creating user ${user.email}:`, authError);
        continue;
      }

      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: authData.user.id,
            email: user.email,
            full_name: user.full_name,
            role_id: roleMap[user.role],
          });

        if (profileError) {
          console.error(`Error creating profile for ${user.email}:`, profileError);
        }
      }
    }

    console.log('Users created successfully');

    const vendors = [
      {
        name: 'BuildTech Solutions',
        contact_person: 'John Smith',
        email: 'john@buildtech.com',
        phone: '+1-555-0101',
        address: '123 Construction Ave, NY',
        status: 'active',
      },
      {
        name: 'Infrastructure Masters',
        contact_person: 'Sarah Johnson',
        email: 'sarah@inframaster.com',
        phone: '+1-555-0102',
        address: '456 Engineering Blvd, CA',
        status: 'active',
      },
      {
        name: 'Global Contractors Inc',
        contact_person: 'Mike Chen',
        email: 'mike@globalcontractors.com',
        phone: '+1-555-0103',
        address: '789 Project Lane, TX',
        status: 'active',
      },
    ];

    const { data: vendorData, error: vendorError } = await supabase
      .from('vendors')
      .upsert(vendors, { onConflict: 'email' })
      .select();

    if (vendorError) {
      console.error('Error creating vendors:', vendorError);
    } else {
      console.log('Vendors created successfully');
    }

    const { data: pmProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', 'pm@projectai.com')
      .maybeSingle();

    if (pmProfile) {
      const projects = [
        {
          name: 'Downtown Office Complex',
          description: 'Construction of a modern 20-story office building in the downtown area',
          project_code: 'PROJ-2024-001',
          status: 'active',
          start_date: '2024-01-15',
          end_date: '2024-12-31',
          budget: 5000000,
          actual_cost: 2100000,
          currency: 'USD',
          owner_id: pmProfile.id,
          progress_percentage: 42,
          kickoff_meeting_date: '2024-01-10T09:00:00',
          kickoff_meeting_notes: 'Initial kickoff with all stakeholders. Discussed timeline and resource allocation.',
        },
        {
          name: 'Highway Bridge Renovation',
          description: 'Complete renovation of the North Bridge connecting the city districts',
          project_code: 'PROJ-2024-002',
          status: 'active',
          start_date: '2024-02-01',
          end_date: '2024-10-30',
          budget: 3500000,
          actual_cost: 1800000,
          currency: 'USD',
          owner_id: pmProfile.id,
          progress_percentage: 51,
          kickoff_meeting_date: '2024-01-28T10:00:00',
          kickoff_meeting_notes: 'Safety protocols established. Environmental impact assessment completed.',
        },
        {
          name: 'Smart City Infrastructure',
          description: 'IoT sensors and smart traffic management system implementation',
          project_code: 'PROJ-2024-003',
          status: 'planning',
          start_date: '2024-03-01',
          end_date: '2025-02-28',
          budget: 8000000,
          actual_cost: 0,
          currency: 'USD',
          owner_id: pmProfile.id,
          progress_percentage: 0,
          kickoff_meeting_date: '2024-02-25T14:00:00',
          kickoff_meeting_notes: 'Technology partners identified. Pilot zones selected.',
        },
        {
          name: 'Residential Complex Phase 1',
          description: 'Construction of 150 residential units with amenities',
          project_code: 'PROJ-2024-004',
          status: 'completed',
          start_date: '2023-06-01',
          end_date: '2024-01-31',
          budget: 4200000,
          actual_cost: 4050000,
          currency: 'USD',
          owner_id: pmProfile.id,
          progress_percentage: 100,
          kickoff_meeting_date: '2023-05-20T11:00:00',
          kickoff_meeting_notes: 'Zoning approvals obtained. Construction permits secured.',
        },
      ];

      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .upsert(projects, { onConflict: 'project_code' })
        .select();

      if (projectError) {
        console.error('Error creating projects:', projectError);
      } else {
        console.log('Projects created successfully');

        const { data: taskOwnerProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('email', 'task.owner@projectai.com')
          .maybeSingle();

        if (projectData && projectData.length > 0 && taskOwnerProfile && vendorData) {
          const project1 = projectData[0];
          const project2 = projectData[1];

          const tasks = [
            {
              project_id: project1.id,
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
              owner_id: taskOwnerProfile.id,
              vendor_id: vendorData[0].id,
            },
            {
              project_id: project1.id,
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
              owner_id: taskOwnerProfile.id,
              vendor_id: vendorData[0].id,
            },
            {
              project_id: project1.id,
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
              owner_id: taskOwnerProfile.id,
              vendor_id: vendorData[1].id,
            },
            {
              project_id: project1.id,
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
              owner_id: pmProfile.id,
              vendor_id: vendorData[2].id,
            },
            {
              project_id: project2.id,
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
              owner_id: taskOwnerProfile.id,
              vendor_id: vendorData[1].id,
            },
            {
              project_id: project2.id,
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
              owner_id: taskOwnerProfile.id,
              vendor_id: vendorData[0].id,
            },
            {
              project_id: project2.id,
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
              owner_id: pmProfile.id,
              vendor_id: vendorData[0].id,
            },
            {
              project_id: project2.id,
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
              owner_id: taskOwnerProfile.id,
              vendor_id: vendorData[1].id,
            },
          ];

          const { data: taskData, error: taskError } = await supabase
            .from('tasks')
            .upsert(tasks, { onConflict: 'task_code' })
            .select();

          if (taskError) {
            console.error('Error creating tasks:', taskError);
          } else {
            console.log('Tasks created successfully');

            if (taskData && taskData.length >= 3) {
              const dependencies = [
                {
                  task_id: taskData[1].id,
                  predecessor_id: taskData[0].id,
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
                {
                  task_id: taskData[2].id,
                  predecessor_id: taskData[1].id,
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
                {
                  task_id: taskData[3].id,
                  predecessor_id: taskData[2].id,
                  dependency_type: 'finish_to_start',
                  lag_days: 0,
                },
              ];

              if (taskData.length >= 8) {
                dependencies.push(
                  {
                    task_id: taskData[5].id,
                    predecessor_id: taskData[4].id,
                    dependency_type: 'finish_to_start',
                    lag_days: 1,
                  },
                  {
                    task_id: taskData[6].id,
                    predecessor_id: taskData[5].id,
                    dependency_type: 'finish_to_start',
                    lag_days: 0,
                  },
                  {
                    task_id: taskData[7].id,
                    predecessor_id: taskData[6].id,
                    dependency_type: 'finish_to_start',
                    lag_days: 0,
                  }
                );
              }

              const { error: depError } = await supabase
                .from('task_dependencies')
                .upsert(dependencies);

              if (depError) {
                console.error('Error creating dependencies:', depError);
              } else {
                console.log('Task dependencies created successfully');
              }
            }

            const taskTemplates = [
              {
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
                created_by: pmProfile.id,
              },
              {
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
                created_by: pmProfile.id,
              },
            ];

            const { error: templateError } = await supabase
              .from('task_templates')
              .upsert(taskTemplates);

            if (templateError) {
              console.error('Error creating templates:', templateError);
            } else {
              console.log('Task templates created successfully');
            }
          }
        }
      }
    }

    const notifications = [
      {
        user_id: pmProfile?.id,
        title: 'Task Completed',
        message: 'Foundation Excavation task has been completed successfully.',
        type: 'task_completed',
        is_read: false,
      },
      {
        user_id: pmProfile?.id,
        title: 'Deadline Approaching',
        message: 'Structural Steel Installation is due in 3 days.',
        type: 'deadline_approaching',
        is_read: false,
      },
      {
        user_id: taskOwnerProfile?.id,
        title: 'Task Assigned',
        message: 'You have been assigned to HVAC System Installation task.',
        type: 'general',
        is_read: true,
      },
    ];

    if (pmProfile && taskOwnerProfile) {
      const { error: notifError } = await supabase.from('notifications').upsert(notifications);

      if (notifError) {
        console.error('Error creating notifications:', notifError);
      } else {
        console.log('Notifications created successfully');
      }
    }

    console.log('Database seeding completed!');
    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    return { success: false, error };
  }
}
