/**
 * Insight Model
 * Represents AI-generated financial insights
 */

export class Insight {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.userId = data.userId || null;
    this.type = data.type || 'general'; // general, expense, risk, goal, investment
    this.severity = data.severity || 'low'; // low, medium, high
    this.title = data.title || '';
    this.message = data.message || '';
    this.recommendation = data.recommendation || '';
    this.category = data.category || null;
    this.amount = data.amount ? parseFloat(data.amount) : null;
    this.facialExpression = data.facialExpression || 'professional';
    this.animation = data.animation || 'Talking_1';
    this.actionable = data.actionable !== undefined ? data.actionable : true;
    this.dismissed = data.dismissed || false;
    this.priority = data.priority || this.calculatePriority();
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
    this.expiresAt = data.expiresAt ? new Date(data.expiresAt) : this.calculateExpiration();
  }

  generateId() {
    return `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  calculatePriority() {
    const severityPriority = {
      high: 1,
      medium: 2,
      low: 3
    };

    return severityPriority[this.severity] || 3;
  }

  calculateExpiration() {
    // Insights expire after 30 days by default
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);
    return expiry;
  }

  isExpired() {
    return new Date() > this.expiresAt;
  }

  dismiss() {
    this.dismissed = true;
  }

  getAvatarResponse() {
    return {
      text: this.message,
      facialExpression: this.facialExpression,
      animation: this.animation,
      recommendation: this.recommendation
    };
  }

  validate() {
    const errors = [];

    if (!this.type || this.type.trim() === '') {
      errors.push('Insight type is required');
    }

    if (!this.message || this.message.trim() === '') {
      errors.push('Message is required');
    }

    if (!['low', 'medium', 'high'].includes(this.severity)) {
      errors.push('Severity must be low, medium, or high');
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
      type: this.type,
      severity: this.severity,
      title: this.title,
      message: this.message,
      recommendation: this.recommendation,
      category: this.category,
      amount: this.amount,
      facialExpression: this.facialExpression,
      animation: this.animation,
      actionable: this.actionable,
      dismissed: this.dismissed,
      priority: this.priority,
      createdAt: this.createdAt.toISOString(),
      expiresAt: this.expiresAt.toISOString()
    };
  }

  static fromJSON(json) {
    return new Insight(json);
  }

  static createFromAnalysis(analysis, userData) {
    const insights = [];

    // Create insights from savings rate
    if (analysis.savingsRate < 10) {
      insights.push(new Insight({
        userId: userData.userId,
        type: 'risk',
        severity: 'high',
        title: 'Low Savings Rate',
        message: `Your savings rate is only ${analysis.savingsRate}%. This leaves little room for emergencies.`,
        recommendation: 'Try to increase savings to at least 20% of income.',
        facialExpression: 'concerned',
        animation: 'Concerned'
      }));
    }

    // Create insights from top category
    if (analysis.trends.length > 0) {
      const topTrend = analysis.trends[0];
      if (topTrend.type === 'high_percentage') {
        insights.push(new Insight({
          userId: userData.userId,
          type: 'expense',
          severity: 'medium',
          title: 'High Category Spending',
          message: topTrend.message,
          recommendation: `Consider reducing ${topTrend.category} expenses by 10-15%.`,
          category: topTrend.category,
          facialExpression: 'professional',
          animation: 'Explaining'
        }));
      }
    }

    // Create insights from anomalies
    analysis.anomalies.forEach(anomaly => {
      insights.push(new Insight({
        userId: userData.userId,
        type: 'expense',
        severity: 'low',
        title: 'Unusual Expense Detected',
        message: anomaly.message,
        recommendation: 'Review if this expense aligns with your financial goals.',
        amount: anomaly.expense.amount,
        category: anomaly.expense.category,
        facialExpression: 'professional',
        animation: 'Talking_1'
      }));
    });

    return insights;
  }

  static createFromRisks(risks, userData) {
    return risks.map(risk => new Insight({
      userId: userData.userId,
      type: 'risk',
      severity: risk.severity,
      title: risk.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      message: risk.message,
      recommendation: risk.recommendation,
      facialExpression: risk.expression,
      animation: risk.animation,
      priority: risk.priority
    }));
  }
}

export default Insight;
