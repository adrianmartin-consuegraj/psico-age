import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type Mode = 'home' | 'quiz';
type Category = 'Reglas de tres' | 'Palabras' | 'Divisiones' | 'Sucesiones';

interface Question {
  category: Category;
  icon: string;
  prompt: string;
  detail: string;
  options: string[];
  answer: string;
  tip: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly mode = signal<Mode>('home');
  readonly xp = signal(240);
  readonly streak = signal(6);
  readonly hearts = signal(5);
  readonly dailyDone = signal(3);
  readonly questionIndex = signal(0);
  readonly selected = signal<string | null>(null);
  readonly checked = signal(false);
  readonly showTip = signal(false);

  readonly questions: Question[] = [
    { category: 'Sucesiones', icon: '↗', prompt: '¿Qué número continúa la serie?', detail: '3 · 6 · 12 · 24 · ?', options: ['30', '36', '48', '54'], answer: '48', tip: 'Compara cada número con el anterior: aquí cada término se multiplica por 2.' },
    { category: 'Reglas de tres', icon: '%', prompt: 'Si 4 cuadernos cuestan 12 €, ¿cuánto cuestan 7?', detail: '4 → 12 €  ·  7 → ? €', options: ['18 €', '20 €', '21 €', '24 €'], answer: '21 €', tip: 'Primero calcula una unidad: 12 ÷ 4 = 3 €. Después multiplica 3 × 7.' },
    { category: 'Palabras', icon: 'Aa', prompt: 'Elige el sinónimo de «parco»', detail: 'Piensa en una persona parca en palabras.', options: ['Hablador', 'Escaso', 'Alegre', 'Rápido'], answer: 'Escaso', tip: 'Parco significa corto, escaso o moderado, especialmente al hablar.' },
    { category: 'Divisiones', icon: '÷', prompt: 'Resuelve la división', detail: '1.764 ÷ 14', options: ['116', '124', '126', '136'], answer: '126', tip: '14 cabe 1 vez en 17; baja el 6, cabe 2 veces en 36; baja el 4, cabe 6 veces en 84.' }
  ];

  readonly current = computed(() => this.questions[this.questionIndex()]);
  readonly progress = computed(() => ((this.questionIndex() + 1) / this.questions.length) * 100);

  start(category?: Category): void {
    const index = category ? this.questions.findIndex(q => q.category === category) : 0;
    this.questionIndex.set(Math.max(index, 0));
    this.resetQuestion();
    this.mode.set('quiz');
  }

  choose(option: string): void {
    if (!this.checked()) this.selected.set(option);
  }

  check(): void {
    if (!this.selected()) return;
    this.checked.set(true);
    if (this.selected() === this.current().answer) {
      this.xp.update(value => value + 15);
      this.dailyDone.update(value => Math.min(value + 1, 5));
    } else {
      this.hearts.update(value => Math.max(value - 1, 0));
    }
  }

  next(): void {
    if (this.questionIndex() === this.questions.length - 1) {
      this.mode.set('home');
      return;
    }
    this.questionIndex.update(value => value + 1);
    this.resetQuestion();
  }

  private resetQuestion(): void {
    this.selected.set(null);
    this.checked.set(false);
    this.showTip.set(false);
  }
}
