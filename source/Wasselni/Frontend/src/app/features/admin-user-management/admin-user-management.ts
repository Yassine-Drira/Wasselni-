import { Component } from '@angular/core';
import { CommonModule,DatePipe } from '@angular/common';

interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  status: 'active' | 'pending' | 'suspended';
  verification: boolean;
  rides: number;
  rating: number;
  joined: Date;
  activeTime: string;
}

@Component({
  selector: 'app-admin-user-management',
  imports: [CommonModule,DatePipe],
  templateUrl: './admin-user-management.html',
  styleUrl: './admin-user-management.css',
  standalone: true
})
export class AdminUserManagement {
  activeTab: 'all' | 'pending' = 'all';
  selectedStatus: string = 'all';
  searchQuery: string = '';

  users: User[] = [
    {
      id: 1,
      name: 'Mohamed Ali',
      email: 'mohamed.ali@email.com',
      avatar: '👤',
      status: 'active',
      verification: true,
      rides: 145,
      rating: 4.9,
      joined: new Date('2024-10-15'),
      activeTime: 'Active 2 hours ago'
    },
    {
      id: 2,
      name: 'Fatma Ben Ahmed',
      email: 'fatma.ahmed@email.com',
      avatar: '👤',
      status: 'active',
      verification: true,
      rides: 89,
      rating: 4.8,
      joined: new Date('2024-10-20'),
      activeTime: 'Active 1 day ago'
    },
    {
      id: 3,
      name: 'Ahmed Khalil',
      email: 'ahmed.khalil@email.com',
      avatar: '👤',
      status: 'pending',
      verification: false,
      rides: 0,
      rating: 0,
      joined: new Date('2025-11-01'),
      activeTime: 'Active 5 hours ago'
    },
    {
      id: 4,
      name: 'Sarah Mansour',
      email: 'sarah.m@email.com',
      avatar: '👤',
      status: 'suspended',
      verification: true,
      rides: 45,
      rating: 3.2,
      joined: new Date('2024-09-05'),
      activeTime: 'Active 1 week ago'
    }
  ];

  get filteredUsers(): User[] {
    let filtered = this.users;

    // Filter by tab
    if (this.activeTab === 'pending') {
      filtered = filtered.filter(u => u.status === 'pending');
    }

    // Filter by status dropdown
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(u => u.status === this.selectedStatus);
    }

    // Filter by search query
    if (this.searchQuery) {
      filtered = filtered.filter(u =>
        u.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    return filtered;
  }

  get pendingCount(): number {
    return this.users.filter(u => u.status === 'pending').length;
  }

  onSearch(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  viewUser(user: User): void {
    console.log('View user:', user);
    // TODO: Navigate to user detail page or open modal
  }

  suspendUser(user: User): void {
    console.log('Suspend user:', user);
    // TODO: Implement suspend logic
    user.status = 'suspended';
  }

  activateUser(user: User): void {
    console.log('Activate user:', user);
    // TODO: Implement activate logic
    user.status = 'active';
  }
}
