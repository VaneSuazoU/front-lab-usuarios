import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { LabService } from '../../services/lab.service';
import { ResultService } from '../../services/result.service';
import { User, Lab, Result } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  users: User[] = [];
  labs: Lab[] = [];
  results: Result[] = [];
  
  stats = {
    totalUsers: 0,
    activeUsers: 0,
    totalLabs: 0,
    activeLabs: 0,
    totalResults: 0,
    pendingResults: 0,
    completedResults: 0,
    reviewedResults: 0
  };

  recentResults: Result[] = [];

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private labService: LabService,
    private resultService: ResultService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.loadData();
  }

  loadData(): void {
    this.userService.getAll().subscribe(users => {
      this.users = users;
      this.stats.totalUsers = users.length;
      this.stats.activeUsers = users.length; // Simplificado - todos los usuarios
    });

    this.labService.getAll().subscribe(labs => {
      this.labs = labs;
      this.stats.totalLabs = labs.length;
      this.stats.activeLabs = labs.length; // Simplificado - todos los labs
    });

    this.resultService.getAll().subscribe(results => {
      this.results = results;
      this.stats.totalResults = results.length;
      this.stats.pendingResults = results.filter(r => r.status === 'pendiente').length;
      this.stats.completedResults = results.filter(r => r.status === 'completado').length;
      this.stats.reviewedResults = results.filter(r => r.status === 'revisado').length;
      
      // Últimos 5 resultados
      this.recentResults = results
        .sort((a, b) => new Date(b.testDate).getTime() - new Date(a.testDate).getTime())
        .slice(0, 5);
    });
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }
}
