
import { PanelType, CalculatorConfig } from './types';

export const PANELS_CONFIG: CalculatorConfig[] = [
  { id: 'basic', name: 'Basic Calculator', type: PanelType.BASIC, description: 'Standard arithmetic operations' },
  { id: 'scientific', name: 'Scientific', type: PanelType.SCIENTIFIC, description: 'Trigonometry & Advanced math' },
  { id: 'fin_advanced', name: 'Financial Pro', type: PanelType.FIN_ADVANCED, description: 'Compound Interest, PV & FV' },
  { id: 'loan', name: 'Loan Estimator', type: PanelType.LOAN, description: 'Monthly payment calculations' },
  { id: 'matrix', name: 'Matrix Solver', type: PanelType.MATRIX, description: '2x2 Matrix determinants' },
  { id: 'unit', name: 'Unit Converter', type: PanelType.UNIT, description: 'Metric to Imperial' },
  { id: 'bmi', name: 'BMI Tracker', type: PanelType.BMI, description: 'Body Mass Index calculator' },
  { id: 'tip', name: 'Tip Splitter', type: PanelType.TIP, description: 'Dining out made easy' },
  { id: 'stats', name: 'Statistics', type: PanelType.STATS, description: 'Mean and standard deviation' },
  { id: 'percentage', name: 'Percentage', type: PanelType.PERCENTAGE, description: 'Growth & Discount tools' },
  { id: 'factorial', name: 'Factorial', type: PanelType.FACTORIAL, description: 'Combinatorics helper' },
  { id: 'log', name: 'Logarithms', type: PanelType.LOG, description: 'Natural & Base 10 logs' },
  { id: 'root', name: 'Radicals', type: PanelType.ROOT, description: 'Square & Cube roots' },
  { id: 'random', name: 'RNG', type: PanelType.RANDOM, description: 'Random Number Generator' }
];
