/**
 * Financial Analyzer Service
 * Analyzes expenses, detects patterns, and generates insights
 */

export class FinancialAnalyzer {
  /**
   * Analyze expenses and generate comprehensive breakdown
   */
  analyzeExpenses(expenses, income = 0) {
    if (!expenses || expenses.length === 0) {
      return {
        totalSpending: 0,
        categoryBreakdown: {},
        trends: [],
        anomalies: [],
        savingsRate: income > 0 ? 100 : 0,
        avgDailySpending: 0
      };
    }

    return {
      totalSpending: this.calculateTotal(expenses),
      categoryBreakdown: this.categorize(expenses),
      trends: this.detectTrends(expenses),
      anomalies: this.findAnomalies(expenses),
      savingsRate: this.calculateSavingsRate(expenses, income),
      avgDailySpending: this.calculateAvgDailySpending(expenses)
    };
  }

  /**
   * Calculate total spending
   */
  calculateTotal(expenses) {
    return expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
  }

  /**
   * Categorize expenses by type
   */
  categorize(expenses) {
    const categories = {};
    
    expenses.forEach(expense => {
      const category = expense.category || 'Uncategorized';
      if (!categories[category]) {
        categories[category] = {
          total: 0,
          count: 0,
          percentage: 0
        };
      }
      categories[category].total += expense.amount || 0;
      categories[category].count += 1;
    });

    // Calculate percentages
    const total = this.calculateTotal(expenses);
    Object.keys(categories).forEach(category => {
      categories[category].percentage = total > 0 
        ? ((categories[category].total / total) * 100).toFixed(2)
        : 0;
    });

    return categories;
  }

  /**
   * Detect spending trends
   */
  detectTrends(expenses) {
    const trends = [];
    const categories = this.categorize(expenses);
    
    // Sort categories by spending
    const sortedCategories = Object.entries(categories)
      .sort((a, b) => b[1].total - a[1].total);

    // Top spending category
    if (sortedCategories.length > 0) {
      const [topCategory, data] = sortedCategories[0];
      trends.push({
        type: 'top_category',
        category: topCategory,
        amount: data.total,
        message: `Your highest spending is in ${topCategory} (₹${data.total.toFixed(2)})`
      });
    }

    // High percentage categories (>30%)
    sortedCategories.forEach(([category, data]) => {
      if (data.percentage > 30) {
        trends.push({
          type: 'high_percentage',
          category,
          percentage: data.percentage,
          message: `${category} accounts for ${data.percentage}% of your spending`
        });
      }
    });

    return trends;
  }

  /**
   * Find anomalies and unusual spending patterns
   */
  findAnomalies(expenses) {
    const anomalies = [];
    
    if (expenses.length === 0) return anomalies;

    // Calculate average expense
    const amounts = expenses.map(e => e.amount || 0);
    const avgExpense = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const threshold = avgExpense * 3; // 3x average

    // Find unusually large expenses
    expenses.forEach(expense => {
      if (expense.amount > threshold) {
        anomalies.push({
          type: 'large_expense',
          expense,
          message: `Unusually large ${expense.category || 'expense'}: ₹${expense.amount.toFixed(2)}`
        });
      }
    });

    return anomalies;
  }

  /**
   * Calculate savings rate
   */
  calculateSavingsRate(expenses, income) {
    if (!income || income <= 0) return 0;
    
    const totalSpending = this.calculateTotal(expenses);
    const savings = income - totalSpending;
    const savingsRate = (savings / income) * 100;
    
    return Math.max(0, savingsRate).toFixed(2);
  }

  /**
   * Calculate average daily spending
   */
  calculateAvgDailySpending(expenses) {
    if (expenses.length === 0) return 0;

    const total = this.calculateTotal(expenses);
    const dates = expenses.map(e => new Date(e.date)).filter(d => !isNaN(d));
    
    if (dates.length === 0) return total / 30; // Default to 30 days

    const minDate = new Date(Math.min(...dates));
    const maxDate = new Date(Math.max(...dates));
    const daysDiff = Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1;
    
    return (total / daysDiff).toFixed(2);
  }

  /**
   * Generate AI-powered insights
   */
  generateInsights(analysis, income = 0) {
    const insights = [];

    // Savings rate insights
    const savingsRate = parseFloat(analysis.savingsRate);
    if (savingsRate < 10) {
      insights.push({
        type: 'low_savings',
        severity: 'high',
        message: `Your savings rate is only ${savingsRate}%. Aim for at least 20% to build financial security.`,
        recommendation: 'Review your expenses and identify areas to cut back.',
        facialExpression: 'concerned',
        animation: 'Concerned'
      });
    } else if (savingsRate >= 20) {
      insights.push({
        type: 'good_savings',
        severity: 'low',
        message: `Great job! You're saving ${savingsRate}% of your income.`,
        recommendation: 'Consider investing your savings for better returns.',
        facialExpression: 'smile',
        animation: 'Thumbs_Up'
      });
    }

    // Category-specific insights
    const categories = analysis.categoryBreakdown;
    Object.entries(categories).forEach(([category, data]) => {
      const percentage = parseFloat(data.percentage);
      
      if (category.toLowerCase().includes('dining') && percentage > 15) {
        insights.push({
          type: 'high_dining',
          severity: 'medium',
          message: `Dining expenses are ${percentage}% of your spending. Consider cooking at home more often.`,
          recommendation: 'Meal planning can save ₹${(data.total * 0.3).toFixed(2)} per month.',
          facialExpression: 'professional',
          animation: 'Explaining'
        });
      }

      if (category.toLowerCase().includes('shopping') && percentage > 20) {
        insights.push({
          type: 'high_shopping',
          severity: 'medium',
          message: `Shopping is ${percentage}% of your budget. Review if all purchases are necessary.`,
          recommendation: 'Try the 24-hour rule before making non-essential purchases.',
          facialExpression: 'professional',
          animation: 'Explaining'
        });
      }
    });

    // Anomaly insights
    if (analysis.anomalies.length > 0) {
      insights.push({
        type: 'anomalies_detected',
        severity: 'medium',
        message: `I detected ${analysis.anomalies.length} unusual expense(s) this month.`,
        recommendation: 'Review large purchases to ensure they align with your financial goals.',
        facialExpression: 'concerned',
        animation: 'Talking_1'
      });
    }

    return insights;
  }

  /**
   * Get budget recommendations
   */
  getBudgetRecommendations(income) {
    if (!income || income <= 0) {
      return null;
    }

    return {
      '50-30-20': {
        name: '50-30-20 Rule',
        needs: (income * 0.5).toFixed(2),
        wants: (income * 0.3).toFixed(2),
        savings: (income * 0.2).toFixed(2),
        description: '50% needs, 30% wants, 20% savings - Balanced approach'
      },
      '60-20-20': {
        name: '60-20-20 Rule',
        needs: (income * 0.6).toFixed(2),
        wants: (income * 0.2).toFixed(2),
        savings: (income * 0.2).toFixed(2),
        description: '60% needs, 20% wants, 20% savings - For higher fixed costs'
      },
      'aggressive_saver': {
        name: 'Aggressive Saver',
        needs: (income * 0.5).toFixed(2),
        wants: (income * 0.2).toFixed(2),
        savings: (income * 0.3).toFixed(2),
        description: '50% needs, 20% wants, 30% savings - Maximize savings'
      }
    };
  }
}

export default new FinancialAnalyzer();
