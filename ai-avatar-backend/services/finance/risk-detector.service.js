/**
 * Risk Detector Service
 * Identifies financial risks and provides warnings
 */

export class RiskDetector {
  /**
   * Detect all financial risks for a user
   */
  detectRisks(userData) {
    const risks = [];

    // Validate input
    if (!userData) {
      return risks;
    }

    const { income = 0, expenses = [], savings = 0, totalSpending = 0 } = userData;

    // Check overspending
    if (this.isOverspending(income, totalSpending || expenses)) {
      risks.push({
        type: 'overspending',
        severity: 'high',
        message: 'Your expenses exceed 90% of your income',
        recommendation: 'Reduce non-essential spending immediately to avoid debt',
        animation: 'Concerned',
        expression: 'worried',
        priority: 1
      });
    }

    // Check emergency fund
    if (!this.hasEmergencyFund(income, savings)) {
      risks.push({
        type: 'no_emergency_fund',
        severity: 'medium',
        message: 'You lack an adequate emergency fund',
        recommendation: 'Build 3-6 months of expenses as emergency savings',
        animation: 'Explaining',
        expression: 'professional',
        priority: 2
      });
    }

    // Check low savings rate
    if (this.hasLowSavingsRate(income, totalSpending || expenses)) {
      risks.push({
        type: 'low_savings',
        severity: 'medium',
        message: 'Your savings rate is below recommended levels',
        recommendation: 'Aim to save at least 20% of your monthly income',
        animation: 'Talking_1',
        expression: 'concerned',
        priority: 3
      });
    }

    // Check high debt indicators
    if (userData.hasHighDebt || this.hasHighDebtPayments(expenses)) {
      risks.push({
        type: 'high_debt',
        severity: 'high',
        message: 'Debt payments are consuming a large portion of income',
        recommendation: 'Consider debt consolidation or aggressive repayment strategy',
        animation: 'Concerned',
        expression: 'worried',
        priority: 1
      });
    }

    // Check inflation risk
    if (this.hasInflationRisk(savings, userData.investments)) {
      risks.push({
        type: 'inflation_risk',
        severity: 'low',
        message: 'Your savings may lose value to inflation',
        recommendation: 'Consider inflation-protected investments like stocks or mutual funds',
        animation: 'Explaining',
        expression: 'professional',
        priority: 4
      });
    }

    // Check poor diversification
    if (this.hasPoorDiversification(userData.investments)) {
      risks.push({
        type: 'poor_diversification',
        severity: 'medium',
        message: 'Your investments lack proper diversification',
        recommendation: 'Spread investments across different asset classes',
        animation: 'Explaining',
        expression: 'professional',
        priority: 3
      });
    }

    // Sort by priority
    return risks.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Check if user is overspending
   */
  isOverspending(income, expensesOrTotal) {
    if (!income || income <= 0) return false;

    const totalSpending = Array.isArray(expensesOrTotal)
      ? expensesOrTotal.reduce((sum, e) => sum + (e.amount || 0), 0)
      : expensesOrTotal;

    const spendingRatio = totalSpending / income;
    return spendingRatio >= 0.9; // 90% or more
  }

  /**
   * Check if user has adequate emergency fund
   */
  hasEmergencyFund(income, savings) {
    if (!income || income <= 0) return true; // Can't determine

    const monthlyExpenses = income * 0.7; // Assume 70% of income for expenses
    const requiredEmergency = monthlyExpenses * 3; // 3 months minimum

    return savings >= requiredEmergency;
  }

  /**
   * Check if savings rate is too low
   */
  hasLowSavingsRate(income, expensesOrTotal) {
    if (!income || income <= 0) return false;

    const totalSpending = Array.isArray(expensesOrTotal)
      ? expensesOrTotal.reduce((sum, e) => sum + (e.amount || 0), 0)
      : expensesOrTotal;

    const savingsRate = ((income - totalSpending) / income) * 100;
    return savingsRate < 10; // Less than 10%
  }

  /**
   * Check for high debt payments
   */
  hasHighDebtPayments(expenses) {
    if (!Array.isArray(expenses) || expenses.length === 0) return false;

    const debtCategories = ['loan', 'credit card', 'debt', 'emi', 'mortgage'];
    const debtPayments = expenses.filter(e => 
      debtCategories.some(keyword => 
        (e.category || '').toLowerCase().includes(keyword) ||
        (e.description || '').toLowerCase().includes(keyword)
      )
    );

    if (debtPayments.length === 0) return false;

    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalDebt = debtPayments.reduce((sum, e) => sum + (e.amount || 0), 0);

    return (totalDebt / totalExpenses) > 0.4; // More than 40% on debt
  }

  /**
   * Check for inflation risk
   */
  hasInflationRisk(savings, investments) {
    // If most money in savings account vs investments
    const totalSavings = savings || 0;
    const totalInvestments = Array.isArray(investments)
      ? investments.reduce((sum, inv) => sum + (inv.amount || 0), 0)
      : investments || 0;

    if (totalSavings + totalInvestments === 0) return false;

    const savingsRatio = totalSavings / (totalSavings + totalInvestments);
    return savingsRatio > 0.8; // More than 80% in savings
  }

  /**
   * Check for poor diversification
   */
  hasPoorDiversification(investments) {
    if (!Array.isArray(investments) || investments.length === 0) {
      return false; // No investments to diversify
    }

    // Check if investments are concentrated in one type
    const types = {};
    investments.forEach(inv => {
      const type = inv.type || 'Unknown';
      types[type] = (types[type] || 0) + (inv.amount || 0);
    });

    const total = Object.values(types).reduce((sum, amt) => sum + amt, 0);
    
    // If any single type is more than 70%, it's poor diversification
    return Object.values(types).some(amt => (amt / total) > 0.7);
  }

  /**
   * Get risk score (0-100, higher is riskier)
   */
  calculateRiskScore(risks) {
    const severityScores = {
      high: 30,
      medium: 15,
      low: 5
    };

    return risks.reduce((score, risk) => {
      return score + (severityScores[risk.severity] || 0);
    }, 0);
  }

  /**
   * Get risk summary message
   */
  getRiskSummary(risks) {
    if (risks.length === 0) {
      return {
        message: "Great! No major financial risks detected.",
        expression: "smile",
        animation: "Thumbs_Up"
      };
    }

    const riskScore = this.calculateRiskScore(risks);
    const highRisks = risks.filter(r => r.severity === 'high').length;

    if (riskScore >= 50 || highRisks >= 2) {
      return {
        message: `I detected ${risks.length} financial risk(s) that need immediate attention.`,
        expression: "worried",
        animation: "Concerned"
      };
    } else if (riskScore >= 20) {
      return {
        message: `I found ${risks.length} area(s) for improvement in your finances.`,
        expression: "professional",
        animation: "Talking_1"
      };
    } else {
      return {
        message: `Your finances look mostly healthy with ${risks.length} minor consideration(s).`,
        expression: "smile",
        animation: "Talking_1"
      };
    }
  }
}

export default new RiskDetector();
