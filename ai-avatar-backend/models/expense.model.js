/**
 * Expense Model
 * Represents a single expense transaction
 */

export class Expense {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.amount = parseFloat(data.amount) || 0;
    this.category = data.category || 'Uncategorized';
    this.description = data.description || '';
    this.date = data.date ? new Date(data.date) : new Date();
    this.paymentMethod = data.paymentMethod || 'cash';
    this.tags = Array.isArray(data.tags) ? data.tags : [];
    this.userId = data.userId || null;
    this.recurring = data.recurring || false;
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  generateId() {
    return `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  validate() {
    const errors = [];

    if (!this.amount || this.amount <= 0) {
      errors.push('Amount must be greater than 0');
    }

    if (!this.category || this.category.trim() === '') {
      errors.push('Category is required');
    }

    if (!(this.date instanceof Date) || isNaN(this.date)) {
      errors.push('Valid date is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  toJSON() {
    return {
      id: this.id,
      amount: this.amount,
      category: this.category,
      description: this.description,
      date: this.date.toISOString(),
      paymentMethod: this.paymentMethod,
      tags: this.tags,
      userId: this.userId,
      recurring: this.recurring,
      createdAt: this.createdAt.toISOString()
    };
  }

  static fromJSON(json) {
    return new Expense(json);
  }

  static getDefaultCategories() {
    return [
      'Food & Dining',
      'Shopping',
      'Transportation',
      'Bills & Utilities',
      'Healthcare',
      'Entertainment',
      'Education',
      'Travel',
      'Personal Care',
      'Groceries',
      'Rent',
      'Insurance',
      'Loan/EMI',
      'Investments',
      'Others'
    ];
  }
}

export default Expense;
