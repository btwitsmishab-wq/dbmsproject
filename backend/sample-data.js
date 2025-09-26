import { query, createPoolAndTestConnection } from './src/services/db.js';
import bcrypt from 'bcrypt';

async function createSampleData() {
  try {
    await createPoolAndTestConnection();
    console.log('📊 Creating sample data...');

    // Create sample users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const voterPassword = await bcrypt.hash('voter123', 10);

    // Insert admin user
    await query(`
      INSERT IGNORE INTO users (name, email, role, password_hash) 
      VALUES ('Admin User', 'admin@voting.com', 'admin', ?)
    `, [adminPassword]);

    // Insert sample voters
    const voters = [
      ['John Doe', 'john@example.com'],
      ['Jane Smith', 'jane@example.com'],
      ['Mike Johnson', 'mike@example.com'],
      ['Sarah Wilson', 'sarah@example.com'],
      ['David Brown', 'david@example.com']
    ];

    for (const [name, email] of voters) {
      await query(`
        INSERT IGNORE INTO users (name, email, role, password_hash) 
        VALUES (?, 'voter', ?)
      `, [name, email, voterPassword]);
    }

    // Create sample elections
    const elections = [
      {
        title: 'Student Council President 2024',
        description: 'Election for Student Council President for the academic year 2024-2025',
        starts_at: '2024-01-01 09:00:00',
        ends_at: '2024-12-31 18:00:00'
      },
      {
        title: 'Class Representative',
        description: 'Choose your class representative for the semester',
        starts_at: '2024-01-15 08:00:00',
        ends_at: '2024-02-15 17:00:00'
      },
      {
        title: 'Sports Committee Head',
        description: 'Election for Sports Committee Head position',
        starts_at: '2024-02-01 10:00:00',
        ends_at: '2024-03-01 16:00:00'
      }
    ];

    const electionIds = [];
    for (const election of elections) {
      const result = await query(`
        INSERT IGNORE INTO elections (title, description, starts_at, ends_at, created_by) 
        VALUES (?, ?, ?, ?, 1)
      `, [election.title, election.description, election.starts_at, election.ends_at]);
      electionIds.push(result.insertId || 1); // Use insertId or fallback to 1
    }

    // Create sample candidates
    const candidates = [
      // Student Council President candidates
      { election_id: electionIds[0], name: 'Alex Thompson', party: 'Progressive Party' },
      { election_id: electionIds[0], name: 'Maria Garcia', party: 'Unity Coalition' },
      { election_id: electionIds[0], name: 'James Wilson', party: 'Student First' },
      
      // Class Representative candidates
      { election_id: electionIds[1], name: 'Emma Davis', party: 'Academic Excellence' },
      { election_id: electionIds[1], name: 'Ryan Miller', party: 'Student Voice' },
      
      // Sports Committee Head candidates
      { election_id: electionIds[2], name: 'Chris Anderson', party: 'Athletic Excellence' },
      { election_id: electionIds[2], name: 'Lisa Chen', party: 'Sports for All' },
      { election_id: electionIds[2], name: 'Tom Rodriguez', party: 'Fitness First' }
    ];

    for (const candidate of candidates) {
      await query(`
        INSERT IGNORE INTO candidates (election_id, name, party) 
        VALUES (?, ?, ?)
      `, [candidate.election_id, candidate.name, candidate.party]);
    }

    // Create some sample votes
    const votes = [
      { election_id: electionIds[0], candidate_id: 1, voter_id: 2 }, // John votes for Alex
      { election_id: electionIds[0], candidate_id: 2, voter_id: 3 }, // Jane votes for Maria
      { election_id: electionIds[1], candidate_id: 4, voter_id: 2 }, // John votes for Emma
      { election_id: electionIds[1], candidate_id: 5, voter_id: 4 }, // Sarah votes for Ryan
    ];

    for (const vote of votes) {
      await query(`
        INSERT IGNORE INTO votes (election_id, candidate_id, voter_id) 
        VALUES (?, ?, ?)
      `, [vote.election_id, vote.candidate_id, vote.voter_id]);
    }

    console.log('✅ Sample data created successfully!');
    console.log('📋 Login credentials:');
    console.log('   Admin: admin@voting.com / admin123');
    console.log('   Voter: john@example.com / voter123');
    console.log('   Voter: jane@example.com / voter123');
    console.log('   Voter: mike@example.com / voter123');
    console.log('   Voter: sarah@example.com / voter123');
    console.log('   Voter: david@example.com / voter123');

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  }
}

createSampleData();
