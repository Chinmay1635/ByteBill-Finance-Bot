/**
 * Budget Model
 * Represents a user's budget plan
 */

export class Budget {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.userId = data.userId || null;
    this.name = data.name || 'Monthly Budget';
    this.income = parseFloat(data.income) || 0;
    this.period = data.period || 'monthly'; // monthly, weekly, yearly
    this.categories = data.categories || this.getDefaultBudgetCategories();
    this.rule = data.rule || '50-30-20'; // 50-30-20, 60-20-20, custom
    this.startDate = data.startDate ? new Date(data.startDate) : new Date();
    this.endDate = data.endDate ? new Date(data.endDate) : this.calculateEndDate();
    this.active = data.active !== undefined ? data.active : true;
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  generateId() {
    return `budget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getDefaultBudgetCategories() {
    const income = this.income;
    
    // Default 50-30-20 rule
    return {
      needs: {
        allocated: income * 0.5,
        spent: 0,
        categories: ['Rent', 'Bills & Utilities', 'Groceries', 'Healthcare', 'Transportation']
      },
      wants: {
        allocated: income * 0.3,
        spent: 0,
        categories: ['Dining', 'Shopping', 'Entertainment', 'Travel']
      },
      savings: {
        allocated: income * 0.2,
        spent: 0,
        categories: ['Savings', 'Investments', 'Emergency Fund']
      }
    };
  }

  calculateEndDate() {
    const end = new Date(this.startDate);
    
    switch (this.period) {
      case 'weekly':
        end.setDate(end.getDate() + 7);
        break;
      case 'monthly':
        end.setMonth(end.getMonth() + 1);
        break;
      case 'yearly':
        end.setFullYear(end.getFullYear() + 1);
        break;
      default:
        end.setMonth(end.getMonth() + 1);
    }
    
    return end;
  }

  applyRule(rule = this.rule) {
    const rules = {
      '50-30-20': { needs: 0.5, wants: 0.3, savings: 0.2 },
      '60-20-20': { needs: 0.6, wants: 0.2, savings: 0.2 },
      '70-20-10': { needs: 0.7, wants: 0.2, savings: 0.1 },
      'aggressive_saver': { needs: 0.5, wants: 0.2, savings: 0.3 }
    };

    const selectedRule = rules[rule] || rules['50-30-20'];
    
    this.categories.needs.allocated = this.income * selectedRule.needs;
    this.categories.wants.allocated = this.income * selectedRule.wants;
    this.categories.savings.allocated = this.income * selectedRule.savings;

    return this.categories;
  }

  updateSpending(expenses) {
    // Reset spending
    this.categories.needs.spent = 0;
    this.categories.wants.spent = 0;
    this.categories.savings.spent = 0;

    // Categorize expenses
    expenses.forEach(expense => {
      const category = expense.category.toLowerCase();
      
      if (this.categories.needs.categories.some(c => category.includes(c.toLowerCase()))) {
        this.categories.needs.spent += expense.amount;
      } else if (this.categories.wants.categories.some(c => category.includes(c.toLowerCase()))) {
        this.categories.wants.spent += expense.amount;
      } else if (this.categories.savings.categories.some(c => category.includes(c.toLowerCase()))) {
        this.categories.savings.spent += expense.amount;
      }
    });

    return this.getProgress();
  }

  getProgress() {
    return {
      needs: {
        allocated: this.categories.needs.allocated,
        spent: this.categories.needs.spent,
        remaining: this.categories.needs.allocated - this.categories.needs.spent,
        percentage: (this.categories.needs.spent / this.categories.needs.allocated) * 100
      },
      wants: {
        allocated: this.categories.wants.allocated,
        spent: this.categories.wants.spent,
        remaining: this.categories.wants.allocated - this.categories.wants.spent,
        percentage: (this.categories.wants.spent / this.categories.wants.allocated) * 100
      },
      savings: {
        allocated: this.categories.savings.allocated,
        spent: this.categories.savings.spent,
        remaining: this.categories.savings.allocated - this.categories.savings.spent,
        percentage: (this.categories.savings.spent / this.categories.savings.allocated) * 100
      },
      overall: {
        totalAllocated: this.income,
        totalSpent: this.categories.needs.spent + this.categories.wants.spent + this.categories.savings.spent,
        percentage: ((this.categories.needs.spent + this.categories.wants.spent + this.categories.savings.spent) / this.income) * 100
      }
    };
  }

  validate() {
    const errors = [];

    if (!this.income || this.income <= 0) {
      errors.push('Income must be greater than 0');
    }

    if (!this.name || this.name.trim() === '') {
      errors.push('Budget name is required');
    }

    if (!(this.startDate instanceof Date) || isNaN(this.startDate)) {
      errors.push('Valid start date is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      name: this.name,
      income: this.income,
      period: this.period,
      categories: this.categories,
      rule: this.rule,
      startDate: this.startDate.toISOString(),
      endDate: this.endDate.toISOString(),
      active: this.active,
      createdAt: this.createdAt.toISOString()
    };
  }

  static fromJSON(json) {
    return new Budget(json);
  }
}

export default Budget;
