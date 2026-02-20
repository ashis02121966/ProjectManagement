import { createClient } from '@supabase/supabase-js';
import type { Database } from '../lib/database.types';

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY!;
const supabase = createClient<Database>(supabaseUrl, supabaseKey);

async function populateMockData() {
  console.log('Starting mock data population...');

  try {
    const { data: roles } = await supabase.from('roles').select('id, name');
    console.log('Available roles:', roles);

    if (!roles || roles.length === 0) {
      console.error('No roles found. Please run the migration first.');
      return;
    }

    const adminRole = roles.find((r) => r.name === 'admin');
    const pmRole = roles.find((r) => r.name === 'project_manager');
    const tmRole = roles.find((r) => r.name === 'task_owner');
    const viewerRole = roles.find((r) => r.name === 'viewer');

    if (!adminRole || !pmRole || !tmRole || !viewerRole) {
      console.error('Required roles not found:', { adminRole, pmRole, tmRole, viewerRole });
      return;
    }

    const users = [
      {
        email: 'admin@projectai.com',
        password: 'admin123',
        full_name: 'Admin User',
        role_id: adminRole?.id,
      },
      {
        email: 'pm1@projectai.com',
        password: 'pm123',
        full_name: 'Sarah Johnson',
        role_id: pmRole?.id,
      },
      {
        email: 'pm2@projectai.com',
        password: 'pm123',
        full_name: 'Michael Chen',
        role_id: pmRole?.id,
      },
      {
        email: 'tm1@projectai.com',
        password: 'tm123',
        full_name: 'Emily Davis',
        role_id: tmRole?.id,
      },
      {
        email: 'tm2@projectai.com',
        password: 'tm123',
        full_name: 'James Wilson',
        role_id: tmRole?.id,
      },
      {
        email: 'tm3@projectai.com',
        password: 'tm123',
        full_name: 'Lisa Martinez',
        role_id: tmRole?.id,
      },
      {
        email: 'viewer@projectai.com',
        password: 'viewer123',
        full_name: 'Guest Viewer',
        role_id: viewerRole?.id,
      },
    ];

    console.log('\nCreating users and profiles...');
    const createdUsers: any[] = [];

    for (const user of users) {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
      });

      if (authError) {
        console.log(`User ${user.email} may already exist, skipping...`);
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', user.email)
          .maybeSingle();
        if (existingProfile) {
          createdUsers.push(existingProfile);
        }
        continue;
      }

      if (authData.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: authData.user.id,
          email: user.email,
          full_name: user.full_name,
          role_id: user.role_id!,
        });

        if (profileError) {
          console.error(`Error creating profile for ${user.email}:`, profileError);
        } else {
          console.log(`✓ Created user: ${user.full_name} (${user.email})`);
          createdUsers.push({
            id: authData.user.id,
            email: user.email,
            full_name: user.full_name,
            role_id: user.role_id,
          });
        }
      }
    }

    const pmUsers = createdUsers.filter((u) => u.role_id === pmRole?.id);
    const tmUsers = createdUsers.filter((u) => u.role_id === tmRole?.id);

    if (pmUsers.length === 0) {
      console.error('No project managers created. Cannot create projects.');
      return;
    }

    console.log('\nCreating vendors...');
    const vendors = [
      {
        name: 'TechCorp Solutions',
        email: 'contact@techcorp.com',
        phone: '+1-555-0101',
        address: '123 Tech Street, San Francisco, CA 94102',
        status: 'active' as const,
      },
      {
        name: 'BuildRight Construction',
        email: 'info@buildright.com',
        phone: '+1-555-0202',
        address: '456 Build Ave, New York, NY 10001',
        status: 'active' as const,
      },
      {
        name: 'DataFlow Analytics',
        email: 'hello@dataflow.com',
        phone: '+1-555-0303',
        address: '789 Data Drive, Austin, TX 78701',
        status: 'active' as const,
      },
      {
        name: 'Legacy Systems Inc',
        email: 'support@legacy.com',
        phone: '+1-555-0404',
        address: '321 Old Road, Boston, MA 02101',
        status: 'inactive' as const,
      },
    ];

    const { data: vendorData, error: vendorError } = await supabase
      .from('vendors')
      .insert(vendors)
      .select();

    if (vendorError) {
      console.error('Error creating vendors:', vendorError);
    } else {
      console.log(`✓ Created ${vendorData?.length || 0} vendors`);
    }

    console.log('\nCreating task templates...');
    const templates = [
      {
        name: 'Initial Planning',
        description: 'Project kickoff and initial planning phase',
        default_duration: 5,
        default_priority: 'high' as const,
        category: 'planning',
      },
      {
        name: 'Requirements Gathering',
        description: 'Collect and document project requirements',
        default_duration: 7,
        default_priority: 'high' as const,
        category: 'analysis',
      },
      {
        name: 'Design Phase',
        description: 'Create design mockups and specifications',
        default_duration: 10,
        default_priority: 'medium' as const,
        category: 'design',
      },
      {
        name: 'Development Sprint',
        description: 'Implementation and coding',
        default_duration: 14,
        default_priority: 'high' as const,
        category: 'development',
      },
      {
        name: 'Quality Assurance',
        description: 'Testing and bug fixing',
        default_duration: 7,
        default_priority: 'high' as const,
        category: 'testing',
      },
      {
        name: 'Deployment',
        description: 'Deploy to production environment',
        default_duration: 2,
        default_priority: 'critical' as const,
        category: 'deployment',
      },
      {
        name: 'Documentation',
        description: 'Create user and technical documentation',
        default_duration: 5,
        default_priority: 'medium' as const,
        category: 'documentation',
      },
      {
        name: 'Client Review',
        description: 'Present deliverables to client',
        default_duration: 3,
        default_priority: 'medium' as const,
        category: 'review',
      },
    ];

    const { data: templateData, error: templateError } = await supabase
      .from('task_templates')
      .insert(templates)
      .select();

    if (templateError) {
      console.error('Error creating templates:', templateError);
    } else {
      console.log(`✓ Created ${templateData?.length || 0} task templates`);
    }

    console.log('\nCreating projects...');
    const projects = [
      {
        name: 'AI-Powered Analytics Platform',
        project_code: 'PROJ-2024-001',
        description:
          'Develop an advanced analytics platform using machine learning for real-time business insights',
        owner_id: pmUsers[0].id,
        start_date: '2024-01-15',
        end_date: '2024-06-30',
        budget: 250000,
        actual_cost: 180000,
        status: 'active' as const,
        progress_percentage: 65,
      },
      {
        name: 'Mobile Banking Application',
        project_code: 'PROJ-2024-002',
        description: 'Build a secure mobile banking app for iOS and Android with biometric authentication',
        owner_id: pmUsers[0].id,
        start_date: '2024-02-01',
        end_date: '2024-08-15',
        budget: 350000,
        actual_cost: 220000,
        status: 'active' as const,
        progress_percentage: 55,
      },
      {
        name: 'E-Commerce Redesign',
        project_code: 'PROJ-2024-003',
        description: 'Complete overhaul of existing e-commerce platform with modern UX',
        owner_id: pmUsers.length > 1 ? pmUsers[1].id : pmUsers[0].id,
        start_date: '2023-10-01',
        end_date: '2024-02-28',
        budget: 180000,
        actual_cost: 175000,
        status: 'completed' as const,
        progress_percentage: 100,
      },
      {
        name: 'Cloud Infrastructure Migration',
        project_code: 'PROJ-2024-004',
        description: 'Migrate on-premise infrastructure to AWS cloud services',
        owner_id: pmUsers.length > 1 ? pmUsers[1].id : pmUsers[0].id,
        start_date: '2024-03-01',
        end_date: '2024-09-30',
        budget: 420000,
        actual_cost: 150000,
        status: 'active' as const,
        progress_percentage: 35,
      },
      {
        name: 'IoT Sensor Network',
        project_code: 'PROJ-2024-005',
        description: 'Deploy IoT sensors for smart building management',
        owner_id: pmUsers[0].id,
        start_date: '2024-04-01',
        end_date: '2024-10-31',
        budget: 280000,
        actual_cost: 85000,
        status: 'planning' as const,
        progress_percentage: 15,
      },
      {
        name: 'Cybersecurity Audit System',
        project_code: 'PROJ-2024-006',
        description: 'Implement automated security auditing and compliance monitoring',
        owner_id: pmUsers.length > 1 ? pmUsers[1].id : pmUsers[0].id,
        start_date: '2024-01-10',
        end_date: '2024-05-15',
        budget: 195000,
        actual_cost: 140000,
        status: 'active' as const,
        progress_percentage: 70,
      },
      {
        name: 'Customer Portal Enhancement',
        project_code: 'PROJ-2023-007',
        description: 'Add new features to customer self-service portal',
        owner_id: pmUsers[0].id,
        start_date: '2023-11-01',
        end_date: '2024-01-31',
        budget: 95000,
        actual_cost: 92000,
        status: 'completed' as const,
        progress_percentage: 100,
      },
      {
        name: 'Data Warehouse Modernization',
        project_code: 'PROJ-2024-008',
        description: 'Update legacy data warehouse to modern cloud-based solution',
        owner_id: pmUsers.length > 1 ? pmUsers[1].id : pmUsers[0].id,
        start_date: '2024-02-15',
        end_date: '2024-07-30',
        budget: 310000,
        actual_cost: 0,
        status: 'on_hold' as const,
        progress_percentage: 20,
      },
    ];

    const { data: projectData, error: projectError } = await supabase
      .from('projects')
      .insert(projects)
      .select();

    if (projectError) {
      console.error('Error creating projects:', projectError);
      return;
    }

    console.log(`✓ Created ${projectData?.length || 0} projects`);

    if (projectData && projectData.length > 0 && tmUsers.length > 0) {
      console.log('\nCreating tasks...');
      const tasks = [];

      for (let i = 0; i < projectData.length; i++) {
        const project = projectData[i];
        const numTasks = Math.floor(Math.random() * 6) + 5;

        for (let j = 0; j < numTasks; j++) {
          const startDate = new Date(project.start_date);
          const taskStart = new Date(startDate.getTime() + j * 7 * 24 * 60 * 60 * 1000);
          const taskEnd = new Date(taskStart.getTime() + 7 * 24 * 60 * 60 * 1000);

          const statuses: Array<'pending' | 'in_progress' | 'completed' | 'blocked'> = [
            'pending',
            'in_progress',
            'completed',
            'blocked',
          ];
          const priorities: Array<'low' | 'medium' | 'high' | 'critical'> = [
            'low',
            'medium',
            'high',
            'critical',
          ];

          tasks.push({
            project_id: project.id,
            name: `Task ${j + 1}: ${
              ['Planning', 'Design', 'Implementation', 'Testing', 'Deployment', 'Review'][
                j % 6
              ]
            }`,
            description: `Detailed work for task ${j + 1} in ${project.name}`,
            owner_id: tmUsers[Math.floor(Math.random() * tmUsers.length)].id,
            start_date: taskStart.toISOString().split('T')[0],
            end_date: taskEnd.toISOString().split('T')[0],
            status: statuses[Math.floor(Math.random() * statuses.length)],
            priority: priorities[Math.floor(Math.random() * priorities.length)],
            progress_percentage: Math.floor(Math.random() * 101),
          });
        }
      }

      const { data: taskData, error: taskError } = await supabase.from('tasks').insert(tasks).select();

      if (taskError) {
        console.error('Error creating tasks:', taskError);
      } else {
        console.log(`✓ Created ${taskData?.length || 0} tasks`);
      }
    }

    if (projectData && projectData.length > 0) {
      console.log('\nCreating satellite data...');
      const satelliteData = projectData.slice(0, 5).map((project, idx) => ({
        project_id: project.id,
        data_type: ['imagery', 'elevation', 'terrain'][idx % 3] as 'imagery' | 'elevation' | 'terrain',
        latitude: 37.7749 + idx * 0.1,
        longitude: -122.4194 + idx * 0.1,
        capture_date: new Date(Date.now() - idx * 7 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          resolution: `${10 + idx}m`,
          cloudCover: Math.floor(Math.random() * 30),
          sensor: 'Sentinel-2',
        },
      }));

      const { data: satData, error: satError } = await supabase
        .from('satellite_data')
        .insert(satelliteData)
        .select();

      if (satError) {
        console.error('Error creating satellite data:', satError);
      } else {
        console.log(`✓ Created ${satData?.length || 0} satellite data entries`);
      }
    }

    if (projectData && projectData.length > 0) {
      console.log('\nCreating project progress records...');
      const progressRecords = [];

      for (const project of projectData.slice(0, 4)) {
        for (let i = 0; i < 5; i++) {
          const recordDate = new Date(project.start_date);
          recordDate.setDate(recordDate.getDate() + i * 14);

          progressRecords.push({
            project_id: project.id,
            recorded_date: recordDate.toISOString().split('T')[0],
            progress_percentage: Math.min(i * 20 + Math.floor(Math.random() * 10), 100),
            notes: `Progress update ${i + 1} for ${project.name}`,
          });
        }
      }

      const { data: progressData, error: progressError } = await supabase
        .from('project_progress')
        .insert(progressRecords)
        .select();

      if (progressError) {
        console.error('Error creating progress records:', progressError);
      } else {
        console.log(`✓ Created ${progressData?.length || 0} progress records`);
      }
    }

    console.log('\n✅ Mock data population complete!');
    console.log('\nTest accounts:');
    console.log('Admin: admin@projectai.com / admin123');
    console.log('PM: pm1@projectai.com / pm123');
    console.log('Team Member: tm1@projectai.com / tm123');
    console.log('Viewer: viewer@projectai.com / viewer123');
  } catch (error) {
    console.error('Error populating mock data:', error);
  }
}

populateMockData();
