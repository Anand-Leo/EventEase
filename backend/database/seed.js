require('dotenv').config();

const bcrypt = require('bcryptjs');
const db = require('./db');

async function seedDatabase() {
    try {
        const adminEmail = 'admin@eventease.com';
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminPassword || adminPassword.length < 8) {
            throw new Error(
                'Set ADMIN_PASSWORD in your .env file'
            );
        }

        const hashedPassword = await bcrypt.hash(
            adminPassword, 10
        );

        const admin = db.prepare(
            'SELECT * FROM users WHERE email = ?'
        ).get(adminEmail);

        if (!admin) {
            db.prepare(`
                INSERT INTO users (
                    name, email, password, role
                )
                VALUES (?, ?, ?, ?)
            `).run(
                'EventEase Admin',
                adminEmail,
                hashedPassword,
                'admin'
            );

            console.log('Admin account created');
        } else {
            console.log('Admin email already exists');
        }

        function futureDate(days) {
            const date = new Date();
            date.setDate(date.getDate() + days);
            date.setHours(18, 0, 0, 0);
            return date.toISOString();
        }

        const events = [
            {
                code: 'EVT001',
                name: 'Electric Music Festival',
                venue: 'New Delhi',
                category: 'Music',
                date: futureDate(10),
                price: 999,
                seats: 150
            },
            {
                code: 'EVT002',
                name: 'Tech Innovation Summit',
                venue: 'Bengaluru',
                category: 'Technology',
                date: futureDate(15),
                price: 1499,
                seats: 200
            },
            {
                code: 'EVT003',
                name: 'Stand-Up Comedy Night',
                venue: 'Mumbai',
                category: 'Comedy',
                date: futureDate(7),
                price: 499,
                seats: 80
            },
            {
                code: 'EVT004',
                name: 'Indian Food Carnival',
                venue: 'Noida',
                category: 'Food',
                date: futureDate(12),
                price: 299,
                seats: 250
            },
            {
                code: 'EVT005',
                name: 'Photography Workshop',
                venue: 'Gurugram',
                category: 'Workshop',
                date: futureDate(20),
                price: 799,
                seats: 40
            },
            {
                code: 'EVT006',
                name: 'Football Championship',
                venue: 'New Delhi',
                category: 'Sports',
                date: futureDate(25),
                price: 599,
                seats: 500
            }
        ];

        const insertEvent = db.prepare(`
            INSERT INTO events (
                event_code,
                name,
                venue,
                category,
                event_date,
                ticket_price,
                seats_available
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(event_code) DO NOTHING
        `);

        const seedEvents = db.transaction(() => {
            for (const event of events) {
                insertEvent.run(
                    event.code,
                    event.name,
                    event.venue,
                    event.category,
                    event.date,
                    event.price,
                    event.seats
                );
            }
        });

        seedEvents();

        console.log('Sample events seeded successfully');
        console.log('Database setup completed');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        db.close();
    }
}

seedDatabase();