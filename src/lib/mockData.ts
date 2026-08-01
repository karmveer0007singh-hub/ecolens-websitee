import { Complaint } from '../types';

export const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: '1',
    title: 'Water Leakage in Main Library',
    description: 'There is a continuous water leak near the east wing bookshelves. It needs urgent attention before it damages the books.',
    category: 'Water Leakage',
    urgency: 'high',
    status: 'resolved',
    location: { lat: 40.7128, lng: -74.0060, landmark: 'Main Library, East Wing' },
    imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=1000',
    reporterId: 'demo-user-123',
    reporterName: 'Demo User',
    createdAt: Date.now() - 86400000 * 2, // 2 days ago
    updatedAt: Date.now() - 86400000 * 1,
  },
  {
    id: '2',
    title: 'Broken Street Light on Campus Drive',
    description: 'The street light is completely broken, making it very dark and unsafe at night.',
    category: 'Broken Street Lights',
    urgency: 'medium',
    status: 'in_progress',
    location: { lat: 40.7135, lng: -74.0050, landmark: 'Campus Drive, Near Gate 2' },
    imageUrl: 'https://images.unsplash.com/photo-1519782504825-9df033d528f8?auto=format&fit=crop&q=80&w=1000',
    reporterId: 'demo-user-123',
    reporterName: 'Demo User',
    createdAt: Date.now() - 3600000 * 5, // 5 hours ago
    updatedAt: Date.now() - 3600000 * 2,
  },
  {
    id: '3',
    title: 'Overflowing Dustbin near Cafeteria',
    description: 'The main dustbin outside the cafeteria is overflowing and creating a mess.',
    category: 'Overflowing Dustbins',
    urgency: 'low',
    status: 'submitted',
    location: { lat: 40.7120, lng: -74.0070, landmark: 'Central Cafeteria' },
    imageUrl: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&q=80&w=1000',
    reporterId: 'demo-user-123',
    reporterName: 'Demo User',
    createdAt: Date.now() - 1800000, // 30 mins ago
    updatedAt: Date.now() - 1800000,
  },
  {
    id: '4',
    title: 'Exposed wires in CS Building',
    description: 'There are exposed electrical wires near the stairwell on the second floor.',
    category: 'Unsafe Electric Wires',
    urgency: 'high',
    status: 'assigned',
    location: { lat: 40.7140, lng: -74.0040, landmark: 'CS Building, 2nd Floor' },
    imageUrl: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b6?auto=format&fit=crop&q=80&w=1000',
    reporterId: 'demo-user-124',
    reporterName: 'Jane Smith',
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 43200000,
  }
];
