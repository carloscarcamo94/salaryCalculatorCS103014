import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonItem, IonInput, IonList, IonLabel, IonSelect, IonSelectOption, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonToolbar, IonTitle, IonButtons, IonBackButton } from "@ionic/angular/standalone";
import { addIcons } from 'ionicons';
import { calculatorOutline} from 'ionicons/icons';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-calculator-form',
  templateUrl: './calculator-form.component.html',
  styleUrls: ['./calculator-form.component.scss'],
  standalone: true,
  imports: [IonBackButton, IonButtons, IonTitle, IonToolbar, IonCardContent, IonCardTitle, IonCardHeader, IonCard, IonIcon, IonButton, IonLabel, IonList, IonInput, IonItem, IonSelect, IonSelectOption, ReactiveFormsModule, DecimalPipe]
})
export class CalculatorFormComponent  implements OnInit {

  //Inyeccion de dependencias
  private fb = inject(FormBuilder)

  //Definición del FormGruop
  salaryForm!: FormGroup

  //Atributos o propiedades
  netSalary: number | null = null
  discounts: number | null = null
  afp: number | null = null
  isss: number | null = null
  isr: number | null = null

  constructor() {
    addIcons({ calculatorOutline });
  }

  ngOnInit() {
    this.initForm();
  }

  initForm(){
    this.salaryForm = this.fb.group({
      grossSalary: ['', [Validators.required, Validators.min(0)] ],
      payFrequency: ['monthly', Validators.required],
    });
  }

  calculateSalary(){
    //Obtener los valores del formulario
    const grossSalary = this.salaryForm.get('grossSalary')?.value;
    const payFrequency = this.salaryForm.get('payFrequency')?.value;

    //Ajuste de salario para cálculo quincenal
    const salary = payFrequency === 'biweekly' ? grossSalary/2 : grossSalary;

    //Descuento AFP
    this.afp = parseFloat((salary * 0.0725).toFixed(2));

    //Descuento ISSS
    this.isss = salary >= 1000 ? 30: parseFloat((salary * 0.03).toFixed(2));

    //Salario después de deducir AFP y ISSS
    const salaryAfterDeductions =
    grossSalary - (payFrequency === 'biweekly' ? this.afp * 2 + this.isss * 2: (this.afp + this.isss));

    //Calcular el ISR (según las tablas actuales)
    this.isr = this.calculateISR(salaryAfterDeductions);

    //Total de descuentos
    const discounts = this.afp + this.isss + this.isr / (payFrequency === 'biweekly' ? 2 : 1);
    this.discounts = parseFloat(discounts.toFixed(2));

    //Si es quincenal, dividimos el resultado
    this.netSalary = parseFloat((salary - discounts).toFixed(2));

    //Ajustamos el ISR quincenalmente
    this.isr = parseFloat((this.isr/(payFrequency === 'biweekly' ? 2 : 1)).toFixed(2));
  }

  calculateISR(salaryAfterDeductions: number): number{
    if(salaryAfterDeductions <= 472){
      return 0; // Exento
    } else if (salaryAfterDeductions > 472 && salaryAfterDeductions <= 895.24){
      return (salaryAfterDeductions - 472) * 0.1 + 17.67;
    } else if (salaryAfterDeductions > 895.24 && salaryAfterDeductions <= 2038.1) {
      return (salaryAfterDeductions - 895.24) * 0.2 + 60;
    } else {
      return (salaryAfterDeductions - 2038.1) * 0.3 + 288.57;
    }
  }
}
