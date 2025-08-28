interface StatsCardsProps {
  stats: {
    totalVehicles: number;
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    totalAssets: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  if (!stats) {
    return null;
  }
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const cards = [
    {
      title: 'Total Vehicles',
      value: stats.totalVehicles.toString(),
      icon: 'fas fa-car text-primary text-2xl',
      testId: 'stat-total-vehicles'
    },
    {
      title: 'Total Assets',
      value: stats.totalAssets.toString(),
      icon: 'fas fa-wallet text-primary text-2xl',
      testId: 'stat-total-assets'
    },
    {
      title: 'Total Income',
      value: formatCurrency(stats.totalIncome),
      icon: 'fas fa-arrow-up text-green-500 text-2xl',
      valueClass: 'text-green-600',
      testId: 'stat-total-income'
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(stats.totalExpenses),
      icon: 'fas fa-arrow-down text-red-500 text-2xl',
      valueClass: 'text-red-600',
      testId: 'stat-total-expenses'
    },
    {
      title: 'Net Profit',
      value: formatCurrency(stats.netProfit),
      icon: 'fas fa-chart-line text-primary text-2xl',
      valueClass: stats.netProfit >= 0 ? 'text-foreground' : 'text-red-600',
      testId: 'stat-net-profit'
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 mb-8">
      {cards.map((card) => (
        <div key={card.title} className="bg-card overflow-hidden shadow rounded-lg border border-border">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <i className={card.icon}></i>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-muted-foreground truncate">{card.title}</dt>
                  <dd>
                    <div className={`text-lg font-medium ${card.valueClass || 'text-foreground'}`} data-testid={card.testId}>
                      {card.value}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
