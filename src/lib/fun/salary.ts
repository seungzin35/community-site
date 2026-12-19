/**
 * 연봉 실수령액 계산 (2026년 기준, 대략적인 값).
 * 실제 월급에서 떼는 소득세는 국세청 간이세액표를 따르므로 몇 천 원~몇 만 원 차이가 날 수 있어요.
 *
 * 2026년 근로자 부담 요율
 * - 국민연금 4.75% (기준소득월액 41만~659만 원, 2026.7~2027.6)
 * - 건강보험 3.595%
 * - 장기요양보험: 건강보험료 × 13.14% (근로자 몫은 건강보험료처럼 절반이 이미 반영된 금액 기준)
 * - 고용보험 0.9%
 */
export const SALARY_RATES = {
  pension: 0.0475,
  pensionMin: 410_000,
  pensionMax: 6_590_000,
  health: 0.03595,
  care: 0.1314,
  employment: 0.009,
};

/** 근로소득공제 (총급여 기준, 한도 2,000만 원) */
function earnedIncomeDeduction(total: number) {
  let value: number;
  if (total <= 5_000_000) value = total * 0.7;
  else if (total <= 15_000_000) value = 3_500_000 + (total - 5_000_000) * 0.4;
  else if (total <= 45_000_000) value = 7_500_000 + (total - 15_000_000) * 0.15;
  else if (total <= 100_000_000) value = 12_000_000 + (total - 45_000_000) * 0.05;
  else value = 14_750_000 + (total - 100_000_000) * 0.02;
  return Math.min(value, 20_000_000);
}

/** 종합소득세 기본세율 */
function incomeTax(base: number) {
  const brackets: [number, number, number][] = [
    [14_000_000, 0.06, 0],
    [50_000_000, 0.15, 1_260_000],
    [88_000_000, 0.24, 5_760_000],
    [150_000_000, 0.35, 15_440_000],
    [300_000_000, 0.38, 19_940_000],
    [500_000_000, 0.4, 25_940_000],
    [1_000_000_000, 0.42, 35_940_000],
    [Infinity, 0.45, 65_940_000],
  ];
  for (const [limit, rate, deduction] of brackets) {
    if (base <= limit) return Math.max(0, base * rate - deduction);
  }
  return 0;
}

/** 근로소득세액공제 (한도 포함) */
function earnedIncomeTaxCredit(tax: number, total: number) {
  const credit = tax <= 1_300_000 ? tax * 0.55 : 715_000 + (tax - 1_300_000) * 0.3;
  let limit: number;
  if (total <= 33_000_000) limit = 740_000;
  else if (total <= 70_000_000) limit = Math.max(660_000, 740_000 - (total - 33_000_000) * 0.008);
  else if (total <= 120_000_000) limit = Math.max(500_000, 660_000 - (total - 70_000_000) / 2);
  else limit = Math.max(200_000, 500_000 - (total - 120_000_000) / 2);
  return Math.min(credit, limit);
}

export type SalaryResult = {
  monthlyGross: number;
  pension: number;
  health: number;
  care: number;
  employment: number;
  incomeTax: number;
  localTax: number;
  totalDeduction: number;
  monthlyNet: number;
  yearlyNet: number;
};

/**
 * @param annual 연봉 (퇴직금 별도)
 * @param nonTaxableMonthly 월 비과세액 (식대 등, 보통 20만 원)
 * @param dependents 부양가족 수 (본인 포함)
 */
export function calculateSalary(annual: number, nonTaxableMonthly = 200_000, dependents = 1): SalaryResult {
  const monthlyGross = annual / 12;
  const monthlyTaxable = Math.max(0, monthlyGross - nonTaxableMonthly);

  const pensionBase = Math.min(Math.max(monthlyTaxable, SALARY_RATES.pensionMin), SALARY_RATES.pensionMax);
  const pension = Math.floor((pensionBase * SALARY_RATES.pension) / 10) * 10;
  const health = Math.floor((monthlyTaxable * SALARY_RATES.health) / 10) * 10;
  const care = Math.floor((health * SALARY_RATES.care) / 10) * 10;
  const employment = Math.floor((monthlyTaxable * SALARY_RATES.employment) / 10) * 10;

  // 1년치 소득세를 대략 계산해서 12로 나눠요.
  const totalPay = monthlyTaxable * 12;
  const earnedIncome = totalPay - earnedIncomeDeduction(totalPay);
  const personal = 1_500_000 * Math.max(1, dependents);
  const insurance = (pension + health + care + employment) * 12;
  const base = Math.max(0, earnedIncome - personal - insurance);
  const computed = incomeTax(base);
  const yearlyIncomeTax = Math.max(0, computed - earnedIncomeTaxCredit(computed, totalPay) - 130_000);
  const monthlyIncomeTax = Math.floor(yearlyIncomeTax / 12 / 10) * 10;
  const localTax = Math.floor(monthlyIncomeTax / 10 / 10) * 10;

  const totalDeduction = pension + health + care + employment + monthlyIncomeTax + localTax;
  const monthlyNet = Math.round(monthlyGross - totalDeduction);
  return {
    monthlyGross: Math.round(monthlyGross),
    pension,
    health,
    care,
    employment,
    incomeTax: monthlyIncomeTax,
    localTax,
    totalDeduction,
    monthlyNet,
    yearlyNet: monthlyNet * 12,
  };
}
