
export enum PanelType {
  BASIC = 'BASIC',
  SCIENTIFIC = 'SCIENTIFIC',
  MATRIX = 'MATRIX',
  UNIT = 'UNIT',
  CURRENCY = 'CURRENCY',
  BMI = 'BMI',
  LOAN = 'LOAN',
  TIP = 'TIP',
  STATS = 'STATS',
  PERCENTAGE = 'PERCENTAGE',
  FACTORIAL = 'FACTORIAL',
  EXPONENT = 'EXPONENT',
  LOG = 'LOG',
  ROOT = 'ROOT',
  RANDOM = 'RANDOM',
  FIN_ADVANCED = 'FIN_ADVANCED'
}

export interface CalculatorConfig {
  id: string;
  name: string;
  type: PanelType;
  description: string;
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export interface CustomTheme {
  bg: string;
  card: string;
  text: string;
  accent: string;
  display: string;
}
