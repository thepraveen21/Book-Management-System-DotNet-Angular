import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookService } from '../../services/book';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-form.html',
  styleUrls: ['./book-form.css']
})
export class BookFormComponent implements OnInit {
  @Input() book: Book | null = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  formData: Book = {
    id: 0,
    title: '',
    author: '',
    isbn: '',
    publicationDate: ''
  };

  isEditMode = false;
  isSaving = false;

  constructor(
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.book) {
      this.isEditMode = true;
      this.formData = { ...this.book };
      this.formData.publicationDate = this.book.publicationDate.substring(0, 10);
      this.cdr.detectChanges();
    }
  }

  onSubmit(): void {
    if (this.isSaving) return;
    this.isSaving = true;

    if (this.isEditMode) {
      this.bookService.update(this.formData.id, this.formData).subscribe({
        next: () => {
          this.isSaving = false;
          this.saved.emit();
        },
        error: (err) => {
          console.error('Update failed', err);
          this.isSaving = false;
        }
      });
    } else {
      this.bookService.create(this.formData).subscribe({
        next: () => {
          this.isSaving = false;
          this.saved.emit();
        },
        error: (err) => {
          console.error('Create failed', err);
          this.isSaving = false;
        }
      });
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}