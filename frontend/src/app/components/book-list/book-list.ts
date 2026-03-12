import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookService } from '../../services/book';
import { Book } from '../../models/book.model';
import { BookFormComponent } from '../book-form/book-form';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, BookFormComponent],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css']
})
export class BookListComponent implements OnInit {
  books: Book[] = [];
  selectedBook: Book | null = null;
  showForm = false;
  toastMessage = '';
  toastType = 'success';
  toastVisible = false;
  private toastTimer: any;

  constructor(
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  showToast(message: string, type: string = 'success') {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastMessage = message;
    this.toastType = type;
    this.toastVisible = true;
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, 3500);
  }

  loadBooks(): void {
    this.bookService.getAll().subscribe({
      next: (data: Book[]) => {
        this.books = [...data];
        this.cdr.detectChanges();
      },
      error: () => this.showToast('Failed to load books', 'error')
    });
  }

  onAdd(): void {
    this.selectedBook = null;
    this.showForm = true;
    this.cdr.detectChanges();
  }

  onEdit(book: Book): void {
    this.showForm = false;
    this.selectedBook = null;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.selectedBook = { ...book };
      this.showForm = true;
      this.cdr.detectChanges();
    }, 50);
  }

  onDelete(id: number): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.bookService.delete(id).subscribe({
        next: () => {
          this.books = this.books.filter(b => b.id !== id);
          this.showToast('📕 Book deleted successfully', 'success');
          this.cdr.detectChanges();
        },
        error: () => this.showToast('Failed to delete book', 'error')
      });
    }
  }

  onFormSaved(): void {
    const isUpdate = this.selectedBook !== null;
    this.showForm = false;
    this.selectedBook = null;
    this.loadBooks();
    this.showToast(
      isUpdate ? '✏️ Book updated successfully' : '📗 Book added successfully',
      'success'
    );
  }

  onFormCancelled(): void {
    this.showForm = false;
    this.selectedBook = null;
    this.cdr.detectChanges();
  }
}