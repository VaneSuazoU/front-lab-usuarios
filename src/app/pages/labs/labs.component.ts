import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LabService } from '../../services/lab.service';
import { AuthService } from '../../services/auth.service';
import { Lab } from '../../models';

@Component({
  selector: 'app-labs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './labs.component.html',
  styleUrls: ['./labs.component.css']
})
export class LabsComponent implements OnInit {
  labs: Lab[] = [];
  filteredLabs: Lab[] = [];
  searchTerm: string = '';
  isAdmin: boolean = false;
  
  showModal: boolean = false;
  labForm: FormGroup;
  editingLab: Lab | null = null;

  constructor(
    private labService: LabService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.labForm = this.fb.group({
      name: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.loadLabs();
  }

  loadLabs(): void {
    this.labService.getAll().subscribe(labs => {
      this.labs = labs;
      this.filteredLabs = labs;
    });
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value.toLowerCase();
    
    if (this.searchTerm) {
      this.filteredLabs = this.labs.filter(l => 
        l.name.toLowerCase().includes(this.searchTerm) ||
        l.address.toLowerCase().includes(this.searchTerm)
      );
    } else {
      this.filteredLabs = this.labs;
    }
  }

  openCreateModal(): void {
    this.editingLab = null;
    this.labForm.reset();
    this.showModal = true;
  }

  openEditModal(lab: Lab): void {
    this.editingLab = lab;
    this.labForm.patchValue(lab);
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingLab = null;
    this.labForm.reset();
  }

  onSubmit(): void {
    if (this.labForm.invalid) {
      return;
    }

    const labData = this.labForm.value;

    if (this.editingLab) {
      this.labService.update(this.editingLab.id, labData).subscribe(() => {
        this.loadLabs();
        this.closeModal();
      });
    } else {
      this.labService.create(labData).subscribe(() => {
        this.loadLabs();
        this.closeModal();
      });
    }
  }

  deleteLab(lab: Lab): void {
    if (confirm(`¿Está seguro de eliminar el laboratorio "${lab.name}"?`)) {
      this.labService.delete(lab.id).subscribe(() => {
        this.loadLabs();
      });
    }
  }
}
