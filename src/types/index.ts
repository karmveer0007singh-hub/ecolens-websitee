export type Role = 'student' | 'faculty' | 'maintenance' | 'administration';
export type IssueStatus = 'submitted' | 'under_review' | 'assigned' | 'in_progress' | 'resolved';
export type UrgencyLevel = 'low' | 'medium' | 'high';
export type IssueCategory =
  | 'Plastic Waste'
  | 'Overflowing Dustbins'
  | 'Water Leakage'
  | 'Broken Street Lights'
  | 'Unsafe Electric Wires'
  | 'Damaged Roads'
  | 'Footpath Damage'
  | 'Hostel Maintenance'
  | 'Classroom Maintenance'
  | 'Toilet Maintenance'
  | 'Parking Issues'
  | 'Garden Maintenance'
  | 'Overcrowding Areas'
  | 'Other Campus Issues';

export interface User {
  uid: string;
  email: string;
  name: string;
  role: Role;
}

export interface Location {
  lat: number;
  lng: number;
  landmark?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  urgency: UrgencyLevel;
  status: IssueStatus;
  location: Location;
  imageUrl: string;
  afterRepairImageUrl?: string;
  reporterId: string;
  reporterName: string;
  assignedTo?: string; // maintenance staff ID
  createdAt: number;
  updatedAt: number;
}
