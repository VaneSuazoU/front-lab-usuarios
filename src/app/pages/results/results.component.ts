import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ResultService } from '../../services/result.service';
import { UserService } from '../../services/user.service';
import { LabService } from '../../services/lab.service';
import { AuthService } from '../../services/auth.service';
import { Result, User, Lab } from '../../models';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.css']
})
export class ResultsComponent implements OnInit {
  results: Result[] = [];
  filteredResults: Result[] = [];
  users: User[] = [];
  labs: Lab[] = [];
  currentUser: User | null = null;
  isAdmin: boolean = false;
  
  selectedStatus: string = 'Todos';
  statuses = ['Todos', 'pendiente', 'completado', 'revisado'];
  
  showModal: boolean = false;
  resultForm: FormGroup;
  editingResult: Result | null = null;

  constructor(
    private resultService: ResultService,
    private userService: UserService,
    private labService: LabService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.resultForm = this.fb.group({
      userId: ['', Validators.required],
      labId: ['', Validators.required],
      testDate: ['', Validators.required],
      resultValue: ['', Validators.required],
      normalRange: ['', Validators.required],
      status: ['pendiente', Validators.required],
      observations: ['']
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.isAdmin = this.authService.isAdmin();
    this.loadData();
  }

  loadData(): void {
    this.userService.getAll().subscribe(users => {
      this.users = users;
    });

    this.labService.getAll().subscribe(labs => {
      this.labs = labs;
    });

    if (this.isAdmin) {
      this.resultService.getAll().subscribe(results => {
        this.results = results;
        this.filteredResults = results;
      });
    } else {
      this.resultService.getByUserId(this.currentUser!.id).subscribe(results => {
        this.results = results;
        this.filteredResults = results;
      });
    }
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    if (status === 'Todos') {
      this.filteredResults = this.results;
    } else {
      this.filteredResults = this.results.filter(r => r.status === status);
    }
  }

  openCreateModal(): void {
    this.editingResult = null;
    this.resultForm.reset({ 
      status: 'pendiente',
      testDate: new Date().toISOString().substring(0, 16)
    });
    this.showModal = true;
  }

  openEditModal(result: Result): void {
    this.editingResult = result;
    this.resultForm.patchValue({
      ...result,
      testDate: new Date(result.testDate).toISOString().substring(0, 16)
    });
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingResult = null;
    this.resultForm.reset();
  }

  onSubmit(): void {
    if (this.resultForm.invalid) {
      return;
    }

    const resultData = {
      ...this.resultForm.value,
      testDate: new Date(this.resultForm.value.testDate).toISOString()
    };

    if (this.editingResult) {
      this.resultService.update(this.editingResult.id, resultData).subscribe(() => {
        this.loadData();
        this.closeModal();
      });
    } else {
      this.resultService.create(resultData).subscribe(() => {
        this.loadData();
        this.closeModal();
      });
    }
  }

  updateStatus(result: Result, status: 'pendiente' | 'completado' | 'revisado'): void {
    this.resultService.updateStatus(result.id, status).subscribe(() => {
      this.loadData();
    });
  }

  deleteResult(result: Result): void {
    if (confirm('¿Está seguro de eliminar este resultado?')) {
      this.resultService.delete(result.id).subscribe(() => {
        this.loadData();
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'pendiente': return 'bg-warning';
      case 'completado': return 'bg-info';
      case 'revisado': return 'bg-success';
      default: return 'bg-secondary';
    }
  }
}
