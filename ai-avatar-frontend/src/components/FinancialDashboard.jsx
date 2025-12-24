import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#1E3A8A', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#EC4899'];

export const FinancialDashboard = ({ userData, onAnalyzeClick }) => {
  const [analysis, setAnalysis] = useState(null);
  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAnalysis = async () => {
    if (!userData?.expenses || userData.expenses.length === 0) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/analyze-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expenses: userData.expenses,
          income: userData.income
        })
      });

      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (error) {
      console.error('Error fetching analysis:', error);
    }
    setLoading(false);
  };

  const fetchRisks = async () => {
    if (!userData) return;

    try {
      const response = await fetch('http://localhost:3000/detect-risks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      const data = await response.json();
      setRisks(data.risks || []);
    } catch (error) {
      console.error('Error fetching risks:', error);
    }
  };

  useEffect(() => {
    fetchAnalysis();
    fetchRisks();
  }, [userData]);

  // Prepare chart data
  const getCategoryChartData = () => {
    if (!analysis?.categoryBreakdown) return [];
    
    return Object.entries(analysis.categoryBreakdown).map(([name, data]) => ({
      name,
      value: data.total,
      percentage: parseFloat(data.percentage)
    }));
  };

  const getSavingsData = () => {
    if (!userData?.income || !analysis) return [];
    
    const spent = analysis.totalSpending || 0;
    const saved = userData.income - spent;
    
    return [
      { name: 'Spending', value: spent, color: '#EF4444' },
      { name: 'Savings', value: Math.max(0, saved), color: '#10B981' }
    ];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white text-xl">Analyzing finances...</div>
      </div>
    );
  }

  return (
    <div className="financial-dashboard p-6 bg-gradient-to-br from-slate-900 to-slate-800 h-full overflow-y-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">Financial Overview</h2>
        <p className="text-slate-300">Your personalized financial dashboard</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-4 shadow-lg">
          <div className="text-blue-100 text-sm mb-1">Monthly Income</div>
          <div className="text-white text-2xl font-bold">
            ₹{(userData?.income || 0).toLocaleString()}
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg p-4 shadow-lg">
          <div className="text-amber-100 text-sm mb-1">Total Spending</div>
          <div className="text-white text-2xl font-bold">
            ₹{(analysis?.totalSpending || 0).toLocaleString()}
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-4 shadow-lg">
          <div className="text-green-100 text-sm mb-1">Savings Rate</div>
          <div className="text-white text-2xl font-bold">
            {analysis?.savingsRate || 0}%
          </div>
        </div>
      </div>

      {/* Charts Row */}
      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Category Breakdown */}
          <div className="bg-slate-800 rounded-lg p-4 shadow-lg">
            <h3 className="text-white text-lg font-semibold mb-4">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={getCategoryChartData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getCategoryChartData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Savings vs Spending */}
          <div className="bg-slate-800 rounded-lg p-4 shadow-lg">
            <h3 className="text-white text-lg font-semibold mb-4">Income Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={getSavingsData()}>
                <XAxis dataKey="name" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8">
                  {getSavingsData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Risk Alerts */}
      {risks.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-4 shadow-lg mb-6">
          <h3 className="text-white text-lg font-semibold mb-3 flex items-center">
            <span className="text-red-400 mr-2">⚠️</span>
            Financial Risks Detected ({risks.length})
          </h3>
          <div className="space-y-2">
            {risks.map((risk, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg ${
                  risk.severity === 'high' ? 'bg-red-900/30 border-l-4 border-red-500' :
                  risk.severity === 'medium' ? 'bg-yellow-900/30 border-l-4 border-yellow-500' :
                  'bg-blue-900/30 border-l-4 border-blue-500'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-white font-medium">{risk.message}</div>
                    <div className="text-slate-300 text-sm mt-1">{risk.recommendation}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    risk.severity === 'high' ? 'bg-red-600 text-white' :
                    risk.severity === 'medium' ? 'bg-yellow-600 text-white' :
                    'bg-blue-600 text-white'
                  }`}>
                    {risk.severity.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => onAnalyzeClick?.('analyze')}
          className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          📊 Analyze Budget
        </button>
        <button
          onClick={() => onAnalyzeClick?.('invest')}
          className="bg-amber-600 hover:bg-amber-700 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          💰 Investment Help
        </button>
        <button
          onClick={() => onAnalyzeClick?.('save')}
          className="bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          💵 Savings Tips
        </button>
        <button
          onClick={() => onAnalyzeClick?.('goals')}
          className="bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          🎯 Set Goals
        </button>
      </div>
    </div>
  );
};

export default FinancialDashboard;
