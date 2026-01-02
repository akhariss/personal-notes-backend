/**
 * ====================================================
 * DATABASE SEEDER
 * ====================================================
 * Script untuk mengisi database dengan data dummy.
 * Berguna untuk development dan testing.
 * 
 * Usage: npm run seed
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { query, pool } = require('./db');

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // 1. Create demo users
    console.log('👤 Creating users...');
    const passwordHash = await bcrypt.hash('demo123', 10);

    const userResult = await query(
      `INSERT INTO users (email, password_hash, name)
       VALUES ($1, $2, $3), ($4, $5, $6)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email, name`,
      [
        'demo@example.com', passwordHash, 'Demo User',
        'test@example.com', passwordHash, 'Test User'
      ]
    );

    const demoUser = userResult.rows[0];
    const testUser = userResult.rows[1];
    console.log(`✅ Created users: ${demoUser.email}, ${testUser.email}\n`);

    // 2. Create tags for demo user
    console.log('🏷️  Creating tags...');
    const tagNames = ['Work', 'Personal', 'Ideas', 'Important', 'Learning'];
    const tags = [];

    for (const tagName of tagNames) {
      const tagResult = await query(
        `INSERT INTO tags (user_id, name)
         VALUES ($1, $2)
         ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
         RETURNING id, name`,
        [demoUser.id, tagName]
      );
      tags.push(tagResult.rows[0]);
    }
    console.log(`✅ Created ${tags.length} tags\n`);

    // 3. Create notes for demo user
    console.log('📝 Creating notes...');
    const notes = [
      {
        title: 'Welcome to Personal Notes!',
        content: 'This is your first note. You can create, edit, and organize your notes easily. Try adding tags, pinning important notes, or archiving old ones!',
        is_pinned: true,
        tags: ['Important']
      },
      {
        title: 'Project Ideas',
        content: '1. Build a mobile app for notes\n2. Add markdown support\n3. Implement real-time sync\n4. Create browser extension',
        tags: ['Ideas', 'Work']
      },
      {
        title: 'Meeting Notes - Jan 2',
        content: 'Discussed new features:\n- Dark mode\n- Collaboration features\n- Export to PDF\n- Voice notes\n\nAction items:\n- Research feasibility\n- Create timeline\n- Assign tasks',
        tags: ['Work', 'Important']
      },
      {
        title: 'Books to Read',
        content: '1. Clean Code by Robert Martin\n2. The Pragmatic Programmer\n3. Design Patterns\n4. You Don\'t Know JS',
        tags: ['Learning', 'Personal']
      },
      {
        title: 'Recipe: Chocolate Cake',
        content: 'Ingredients:\n- 2 cups flour\n- 1.5 cups sugar\n- 3/4 cup cocoa\n- 2 eggs\n- 1 cup milk\n\nBake at 350°F for 30 minutes.',
        tags: ['Personal']
      },
      {
        title: 'Workout Plan',
        content: 'Monday: Chest & Triceps\nTuesday: Back & Biceps\nWednesday: Rest\nThursday: Legs\nFriday: Shoulders\nWeekend: Cardio',
        tags: ['Personal']
      },
      {
        title: 'JavaScript Tips',
        content: '- Use const/let instead of var\n- Destructuring for cleaner code\n- Arrow functions for callbacks\n- Async/await for promises\n- Template literals for strings',
        tags: ['Learning', 'Work']
      },
      {
        title: 'Old Note (Archived)',
        content: 'This note has been archived. You can still access it but it won\'t appear in your main notes.',
        is_archived: true,
        tags: ['Personal']
      }
    ];

    for (const noteData of notes) {
      // Create note
      const noteResult = await query(
        `INSERT INTO notes (user_id, title, content, is_pinned, is_archived)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [
          demoUser.id,
          noteData.title,
          noteData.content,
          noteData.is_pinned || false,
          noteData.is_archived || false
        ]
      );

      const noteId = noteResult.rows[0].id;

      // Attach tags
      if (noteData.tags) {
        for (const tagName of noteData.tags) {
          const tag = tags.find(t => t.name === tagName);
          if (tag) {
            await query(
              'INSERT INTO note_tags (note_id, tag_id) VALUES ($1, $2)',
              [noteId, tag.id]
            );
          }
        }
      }
    }
    console.log(`✅ Created ${notes.length} notes\n`);

    // 4. Create some notes for test user
    console.log('📝 Creating notes for test user...');
    const testNoteResult = await query(
      `INSERT INTO notes (user_id, title, content)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [testUser.id, 'Test Note', 'This is a test note for the test user.']
    );
    console.log(`✅ Created test note\n`);

    // Print summary
    console.log('====================================================');
    console.log('✨ Seeding completed successfully!');
    console.log('====================================================\n');
    console.log('📊 Summary:');
    console.log(`   • Users: ${userResult.rows.length}`);
    console.log(`   • Tags: ${tags.length}`);
    console.log(`   • Notes: ${notes.length + 1}`);
    console.log('\n🔐 Demo Login Credentials:');
    console.log(`   Email: ${demoUser.email}`);
    console.log('   Password: demo123');
    console.log('\n🧪 Test Login Credentials:');
    console.log(`   Email: ${testUser.email}`);
    console.log('   Password: demo123');
    console.log('\n====================================================\n');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
};

// Run seeder
seedData();
