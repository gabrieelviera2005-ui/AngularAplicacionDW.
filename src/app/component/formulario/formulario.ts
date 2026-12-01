import { Component, computed, effect, input, output } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

export interface FormOption {
  label: string;
  value: string | number;
}

export interface FormField {
  key: string;
  label: string;
  type?: string;
  placeholder?: string;
  value?: string | number | null;
  min?: number;
  step?: number;
  options?: FormOption[];
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-formulario',
  styleUrl: './formulario.css',
  templateUrl: './formulario.html',
})
export class Formulario {
  fields = input<FormField[]>([]);
  resetKey = input(0);
  submitForm = output<Record<string, string | number | null>>();
  private lastResetKey = 0;
  private readonly resetEffect = effect(() => {
    const resetKey = this.resetKey();
    if (resetKey !== this.lastResetKey) {
      this.lastResetKey = resetKey;
      this.form().reset();
    }
  });

  form = computed(() => {
    const group: Record<string, FormControl<string | number | null>> = {};
    this.fields().forEach((field) => {
      const initialValue = field.value ?? '';
      const validators = [Validators.required];
      if (field.type === 'email') {
        validators.push(Validators.email);
      }
      if (field.min !== undefined) {
        validators.push(Validators.min(field.min));
      }
      group[field.key] = new FormControl<string | number | null>(initialValue, {
        validators,
      });
    });
    return new FormGroup(group);
  });

  onSubmit() {
    const currentForm = this.form();
    if (currentForm.valid) {
      this.submitForm.emit(currentForm.getRawValue());
    }
  }
}
