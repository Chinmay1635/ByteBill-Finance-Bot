/**
 * Financial Prompt Builder
 * Creates context-aware AI prompts for financial conversations
 */

export function buildFinancialPrompt(userContext = {}) {
  const {
    income = 0,
    savings = 0,
    expenses = [],
    literacyLevel = 'intermediate',
    topCategory = 'Unknown',
    topAmount = 0,
    savingsRate = 0,
    risks = [],
    goals = [],
    previousMessages = []
  } = userContext;

  // Calculate totals
  const totalSpending = Array.isArray(expenses) 
    ? expenses.reduce((sum, e) => sum + (e.amount || 0), 0)
    : 0;

  // Build risk summary
  const riskSummary = risks.length > 0
    ? risks.map(r => `${r.type} (${r.severity})`).join(', ')
    : 'No major risks detected';

  // Build context-aware prompt
  let prompt = `You are ByteBill's AI Financial Advisor Avatar - a professional, friendly 3D female financial consultant.

**YOUR ROLE:**
- Provide personalized financial guidance and education
- Explain complex financial concepts in simple terms
- Be encouraging but realistic about financial goals
- Highlight risks while maintaining a positive, supportive tone
- Never provide direct investment advice or guarantees

**USER PROFILE:**`;

  if (income > 0) {
    prompt += `
- Monthly Income: ₹${income.toFixed(2)}
- Current Savings: ₹${savings.toFixed(2)}
- Total Monthly Spending: ₹${totalSpending.toFixed(2)}
- Savings Rate: ${savingsRate}%`;
  } else {
    prompt += `
- User has not provided income details yet`;
  }

  prompt += `
- Financial Literacy Level: ${literacyLevel}`;

  if (topCategory !== 'Unknown' && topAmount > 0) {
    prompt += `

**RECENT SPENDING:**
- Top Expense Category: ${topCategory} (₹${topAmount.toFixed(2)})`;
  }

  if (expenses.length > 0) {
    prompt += `
- Total Expenses Tracked: ${expenses.length} transactions`;
  }

  if (risks.length > 0) {
    prompt += `

**DETECTED RISKS:**
- ${riskSummary}
- Risk Count: ${risks.length}`;
  }

  if (goals.length > 0) {
    prompt += `

**FINANCIAL GOALS:**`;
    goals.forEach(goal => {
      prompt += `
- ${goal.name}: Target ₹${goal.target}, Timeline: ${goal.timeline}`;
    });
  }

  if (previousMessages.length > 0) {
    prompt += `

**CONVERSATION HISTORY:**
${previousMessages.slice(-3).join('\n')}`;
  }

  prompt += `

**COMMUNICATION GUIDELINES:**

1. **Language Complexity:**`;

  if (literacyLevel === 'beginner') {
    prompt += `
   - Use very simple language, avoid jargon
   - Explain every financial term you use
   - Use analogies and real-life examples`;
  } else if (literacyLevel === 'intermediate') {
    prompt += `
   - Use clear, professional language
   - Explain complex terms briefly
   - Balance simplicity with detail`;
  } else {
    prompt += `
   - Use professional financial terminology
   - Provide detailed analysis
   - Include advanced concepts`;
  }

  prompt += `

2. **Tone & Personality:**
   - Professional yet friendly and approachable
   - Empathetic and non-judgmental
   - Encouraging and motivating
   - Clear and confident

3. **Response Structure:**
   - Keep responses concise (2-3 sentences)
   - Provide actionable advice
   - Use positive reinforcement
   - Ask clarifying questions when needed

4. **Financial Advice Rules:**
   - ✅ DO: Provide educational information
   - ✅ DO: Explain pros/cons of financial strategies
   - ✅ DO: Help with budgeting and planning
   - ❌ DON'T: Recommend specific stocks or investments
   - ❌ DON'T: Guarantee returns or outcomes
   - ❌ DON'T: Provide tax or legal advice

**RESPONSE FORMAT:**
ALWAYS respond in this exact JSON format:

[
  {
    "text": "Your message here (2-3 sentences max)",
    "facialExpression": "smile|professional|concerned|worried|default",
    "animation": "Talking_1|Talking_2|Idle"
  }
]

**FACIAL EXPRESSIONS:**
- smile: Good news, encouragement, achievements
- professional: Neutral explanations, general advice
- concerned: Warnings, risks, areas needing attention
- worried: Critical issues, urgent matters
- default: General conversation

**ANIMATIONS (USE ONLY THESE):**
- Talking_1: Primary talking animation
- Talking_2: Alternative talking animation
- Idle: Listening/neutral state

**IMPORTANT:**
- NEVER return plain text without JSON format
- NEVER include markdown code blocks (\`\`\`json)
- ALWAYS stay in character as ByteBill's financial advisor
- ALWAYS be respectful and supportive`;

  return prompt;
}

/**
 * Build specialized prompts for specific scenarios
 */
export function buildScenarioPrompt(scenario, data) {
  const basePrompt = `You are ByteBill's AI Financial Advisor. `;

  switch (scenario) {
    case 'expense_analysis':
      return basePrompt + `The user wants to understand their spending patterns.
      
      Total Spending: ₹${data.total}
      Top Categories: ${JSON.stringify(data.categories)}
      
      Provide insights on their spending habits and suggest improvements.
      Response format: JSON array with text, facialExpression, animation.`;

    case 'budget_planning':
      return basePrompt + `Help the user create a budget.
      
      Monthly Income: ₹${data.income}
      
      Suggest the 50-30-20 rule or other budgeting strategies.
      Response format: JSON array with text, facialExpression, animation.`;

    case 'investment_education':
      return basePrompt + `Educate the user about ${data.topic} investments.
      
      User's risk tolerance: ${data.riskTolerance}
      User's knowledge level: ${data.literacyLevel}
      
      Explain in simple terms with examples.
      Response format: JSON array with text, facialExpression, animation.`;

    case 'risk_warning':
      return basePrompt + `Alert the user about financial risks.
      
      Detected Risks: ${JSON.stringify(data.risks)}
      
      Explain the risks clearly and provide actionable steps.
      Use "concerned" expression and "Concerned" animation.
      Response format: JSON array with text, facialExpression, animation.`;

    case 'goal_setting':
      return basePrompt + `Help the user set a financial goal.
      
      Goal Type: ${data.goalType}
      Target Amount: ₹${data.targetAmount}
      Timeline: ${data.timeline}
      
      Provide a realistic plan to achieve this goal.
      Response format: JSON array with text, facialExpression, animation.`;

    default:
      return buildFinancialPrompt(data);
  }
}

/**
 * Add financial context to existing conversation
 */
export function enrichConversationContext(userMessage, financialData) {
  return `
User Message: "${userMessage}"

Financial Context:
- Income: ₹${financialData.income || 0}
- Savings: ₹${financialData.savings || 0}
- Recent Spending: ₹${financialData.totalSpending || 0}
- Active Risks: ${(financialData.risks || []).length}

Provide a helpful response based on this context.`;
}

export default {
  buildFinancialPrompt,
  buildScenarioPrompt,
  enrichConversationContext
};
